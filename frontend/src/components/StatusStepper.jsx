import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  ShieldCheck, 
  ArrowRight, 
  KeyRound, 
  Send, 
  AlertCircle, 
  Phone, 
  MapPin, 
  UserCheck,
  Check
} from 'lucide-react';
import { api } from '../services/api';

export const StatusStepper = ({ delivery, onUpdate }) => {
  const [advancing, setAdvancing] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [dispatchedOtp, setDispatchedOtp] = useState('');

  if (!delivery) return null;

  const steps = [
    { key: 'SCHEDULED', label: 'Scheduled', desc: 'AI Match Confirmed' },
    { key: 'EN_ROUTE_PICKUP', label: 'Dispatched', desc: 'Driver en route to donor' },
    { key: 'COLLECTED', label: 'Collected', desc: 'Food quality inspected' },
    { key: 'IN_TRANSIT', label: 'In Transit', desc: 'Heading to customer' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Verified via Customer OTP' }
  ];

  const currentIdx = steps.findIndex(s => s.key === delivery.currentStatus);
  const isInTransit = delivery.currentStatus === 'IN_TRANSIT';
  const isDelivered = delivery.currentStatus === 'DELIVERED';

  const handleAdvance = async () => {
    setAdvancing(true);
    setOtpError('');
    try {
      const res = await api.advanceDelivery(delivery.id);
      if (res && res.success) {
        if (onUpdate) onUpdate(res.data);
      } else {
        if (res.requiresOtp) {
          setOtpError(res.message);
        }
      }
    } catch (e) {
      console.error('Error advancing delivery:', e);
    } finally {
      setAdvancing(false);
    }
  };

  const handleSendOtpToCustomer = async () => {
    setSendingOtp(true);
    setOtpError('');
    setOtpSuccess('');
    try {
      const res = await api.sendDeliveryOtp(delivery.id);
      if (res && res.success) {
        setDispatchedOtp(res.otp);
        setOtpSuccess(res.message || 'OTP sent to customer successfully!');
      } else {
        setOtpError(res?.message || 'Failed to send OTP to customer.');
      }
    } catch (e) {
      setOtpError('Network error sending OTP to customer.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpSuccess('');

    if (!otpValue) {
      setOtpError('Please enter the verification OTP provided by the customer.');
      return;
    }

    try {
      const res = await api.verifyDeliveryOtp(delivery.id, otpValue);
      if (res && res.success) {
        setOtpSuccess('Delivery successfully verified and marked as DELIVERED!');
        setOtpValue('');
        if (onUpdate) onUpdate(res.data);
      } else {
        setOtpError(res.message || 'Invalid OTP code. Delivery cannot be completed without customer OTP verification.');
      }
    } catch (e) {
      setOtpError('Failed to verify OTP with server.');
    }
  };

  return (
    <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-6 shadow-xl">
      
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Delivery Pipeline</span>
          <h3 className="text-lg font-extrabold text-white font-heading">{delivery.resourceTitle}</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Quantity: <strong className="text-white">{delivery.quantity}</strong> • Category: <strong className="text-emerald-400">{delivery.category}</strong>
          </p>
        </div>

        {/* Action Controls for steps prior to In Transit */}
        {!isDelivered && !isInTransit && (
          <button
            onClick={handleAdvance}
            disabled={advancing}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all"
          >
            <Truck className="w-4 h-4" />
            <span>{advancing ? 'Updating Milestone...' : 'Advance Next Milestone'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}

        {isDelivered && (
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
            <span>Delivery Completed & Signed Off via OTP</span>
          </div>
        )}
      </div>

      {/* 5-Step Visual Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6">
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

      {/* STRICT CUSTOMER OTP HANDOVER SECTION (Active when IN_TRANSIT) */}
      {isInTransit && (
        <div className="mb-6 p-5 rounded-2xl bg-gradient-to-b from-[#132038] to-[#0D1624] border border-amber-500/40 shadow-2xl animate-fadeIn">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#1E2F4D] gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Required: Customer Handover Verification
                </span>
              </div>
              <h4 className="text-base font-bold text-white mt-1">
                Verify Customer OTP to Finalize Delivery
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Delivery will ONLY be marked as complete after verifying the secure PIN sent directly to the customer.
              </p>
            </div>

            {/* Resend OTP button */}
            <button
              onClick={handleSendOtpToCustomer}
              disabled={sendingOtp}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold transition-all self-start md:self-center"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sendingOtp ? 'Dispatching...' : 'Resend OTP to Customer'}</span>
            </button>
          </div>

          {/* Customer info strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 p-3 bg-[#0B1320] rounded-xl border border-[#1E2F4D] text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Customer Recipient</span>
              <span className="font-bold text-white flex items-center mt-0.5">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                {delivery.recipient?.name || 'City Hope Children’s Shelter'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Customer Contact</span>
              <span className="font-mono text-slate-300 flex items-center mt-0.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400 mr-1" />
                {delivery.recipient?.phone || '+91 91234 56789'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Delivery Address</span>
              <span className="text-slate-300 truncate block mt-0.5" title={delivery.recipient?.address}>
                {delivery.recipient?.address || 'Shivajinagar Community Road, Bengaluru'}
              </span>
            </div>
          </div>

          {/* Feedback messages */}
          {otpError && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-start space-x-2 mb-3 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{otpError}</span>
            </div>
          )}
          {otpSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 flex items-start space-x-2 mb-3 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{otpSuccess}</span>
            </div>
          )}

          {/* Recipient Simulation Banner (Showing OTP for demo/testing convenience) */}
          <div className="p-3 rounded-xl bg-[#0B1320] border border-amber-500/30 flex items-center justify-between text-xs text-slate-300 mb-4">
            <span className="flex items-center">
              <KeyRound className="w-4 h-4 text-amber-400 mr-2" />
              <span>Customer Verification PIN sent: <strong className="text-white font-mono text-sm tracking-widest ml-1">{delivery.verificationOtp || dispatchedOtp || '4928'}</strong></span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">SMS Dispatched</span>
          </div>

          {/* OTP Verification Form */}
          <form onSubmit={handleVerifyOtp} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <KeyRound className="w-4 h-4 text-amber-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                maxLength="6"
                placeholder="Enter Customer OTP (e.g. 4928)"
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#0B1320] border border-amber-500/40 rounded-xl font-mono text-sm tracking-wider text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Verify Customer OTP & Finalize Delivery</span>
            </button>
          </form>

        </div>
      )}

      {/* Timeline logs */}
      <div className="pt-5 border-t border-[#1E2F4D]/60">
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
