import React, { useState } from 'react';
import { CheckCircle2, Clock, Truck, ShieldCheck, ArrowRight, KeyRound } from 'lucide-react';
import { api } from '../services/api';

export const StatusStepper = ({ delivery, onUpdate }) => {
  const [advancing, setAdvancing] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');

  if (!delivery) return null;

  const steps = [
    { key: 'SCHEDULED', label: 'Scheduled', desc: 'AI Match Confirmed' },
    { key: 'EN_ROUTE_PICKUP', label: 'Dispatched', desc: 'Driver en route to donor' },
    { key: 'COLLECTED', label: 'Collected', desc: 'Food quality inspected' },
    { key: 'IN_TRANSIT', label: 'In Transit', desc: 'Heading to recipient' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Handshake verified' }
  ];

  const currentIdx = steps.findIndex(s => s.key === delivery.currentStatus);

  const handleAdvance = async () => {
    setAdvancing(true);
    try {
      const res = await api.advanceDelivery(delivery.id);
      if (res && res.success) {
        if (onUpdate) onUpdate(res.data);
      }
    } catch (e) {
      console.error('Error advancing delivery:', e);
    } finally {
      setAdvancing(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    try {
      const res = await api.verifyDeliveryOtp(delivery.id, otpValue);
      if (res && res.success) {
        setShowOtpInput(false);
        setOtpValue('');
        if (onUpdate) onUpdate(res.data);
      } else {
        setOtpError(res.message || 'Incorrect OTP code');
      }
    } catch (e) {
      setOtpError('Failed to verify OTP');
    }
  };

  return (
    <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Delivery Pipeline</span>
          <h3 className="text-lg font-extrabold text-white font-heading">{delivery.resourceTitle}</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Quantity: <strong className="text-white">{delivery.quantity}</strong> • Category: <strong className="text-emerald-400">{delivery.category}</strong>
          </p>
        </div>

        {/* Milestone Action Buttons */}
        <div className="flex items-center space-x-2">
          {delivery.currentStatus !== 'DELIVERED' && (
            <>
              <button
                onClick={handleAdvance}
                disabled={advancing}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-md transition-all"
              >
                <Truck className="w-4 h-4" />
                <span>{advancing ? 'Updating...' : 'Advance Next Milestone'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setShowOtpInput(!showOtpInput)}
                className="flex items-center space-x-1.5 bg-[#1E2F4D] hover:bg-slate-700 text-amber-300 text-xs font-semibold px-3 py-2 rounded-xl border border-amber-500/30 transition-all"
              >
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Verify OTP Handshake</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* OTP verification input form */}
      {showOtpInput && (
        <form onSubmit={handleVerifyOtp} className="mb-6 p-4 rounded-xl bg-[#0B1320] border border-amber-500/30 flex items-center space-x-3">
          <KeyRound className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div className="flex-1">
            <input
              type="text"
              placeholder={`Enter recipient PIN (e.g. ${delivery.verificationOtp})`}
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value)}
              className="w-full bg-[#131F33] border border-[#1E2F4D] rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            {otpError && <p className="text-[11px] text-red-400 mt-1">{otpError}</p>}
          </div>
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs px-4 py-1.5 rounded-lg transition-colors"
          >
            Confirm
          </button>
        </form>
      )}

      {/* 5-Step Visual Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {steps.map((s, idx) => {
          const isDone = idx < currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div 
              key={s.key} 
              className={`p-3.5 rounded-xl border transition-all ${
                isCurrent 
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-white ring-1 ring-emerald-500/30' 
                  : isDone 
                  ? 'bg-[#0B1320] border-[#1E2F4D] text-emerald-400' 
                  : 'bg-[#0B1320]/50 border-[#1E2F4D]/50 text-slate-500'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1.5">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : isCurrent ? (
                  <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center animate-pulse flex-shrink-0">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                ) : (
                  <Clock className="w-4 h-4 text-slate-600 flex-shrink-0" />
                )}
                <span className="text-xs font-bold">{s.label}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Timeline logs */}
      <div className="mt-6 pt-5 border-t border-[#1E2F4D]/60">
        <span className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Audit Log & Timestamps</span>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {delivery.statusTimeline?.map((t, i) => (
            <div key={i} className="flex items-start justify-between text-xs p-2 rounded-lg bg-[#0B1320]/60 border border-[#1E2F4D]/40">
              <span className="text-slate-300">
                <strong className="text-emerald-400 mr-2">[{t.status}]</strong> {t.note}
              </span>
              <span className="text-[10px] text-slate-500 font-mono flex-shrink-0 ml-2">
                {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
