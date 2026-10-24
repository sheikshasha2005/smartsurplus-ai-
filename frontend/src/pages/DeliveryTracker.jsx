import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  RefreshCw, 
  Navigation, 
  ShieldCheck, 
  Package 
} from 'lucide-react';
import { MapSimulation } from '../components/MapSimulation';
import { StatusStepper } from '../components/StatusStepper';
import { api } from '../services/api';

export const DeliveryTracker = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeliveries();
    const interval = setInterval(loadDeliveries, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadDeliveries = async () => {
    try {
      const res = await api.getDeliveries();
      if (res && res.success) {
        setDeliveries(res.data);
        if (res.data.length > 0 && !selectedId) {
          setSelectedId(res.data[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching deliveries:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (updatedDelivery) => {
    setDeliveries(prev => prev.map(d => d.id === updatedDelivery.id ? updatedDelivery : d));
  };

  const currentDelivery = deliveries.find(d => d.id === selectedId) || deliveries[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-2">
            <Truck className="w-3.5 h-3.5" />
            <span>Real-Time Fleet & Logistics Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Pickup Assignment & Live Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Monitor surplus collection, temperature-safe transport, and verify receipt via secure digital OTP handshakes.
          </p>
        </div>

        <button
          onClick={loadDeliveries}
          className="flex items-center space-x-2 bg-[#0B1320] border border-[#1E2F4D] hover:border-emerald-500/40 text-slate-300 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Status</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-400">Connecting to Live Route Telemetry...</p>
        </div>
      ) : deliveries.length === 0 ? (
        <div className="p-12 text-center bg-[#131F33]/50 border border-[#1E2F4D] rounded-2xl text-slate-400">
          <Truck className="w-10 h-10 mx-auto text-slate-600 mb-2" />
          <p className="text-sm font-semibold text-slate-300">No active deliveries scheduled.</p>
          <p className="text-xs text-slate-500 mt-1">Claim a surplus item on the dashboard to dispatch a pickup.</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Active Deliveries Session Bar */}
          <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
            {deliveries.map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedId(d.id)}
                className={`p-3.5 rounded-2xl border text-left min-w-[260px] transition-all ${
                  selectedId === d.id
                    ? 'bg-amber-500/15 border-amber-500/50 text-white ring-1 ring-amber-500/30'
                    : 'bg-[#131F33] border-[#1E2F4D] text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-bold text-white truncate max-w-[150px]">{d.recipient?.name}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    d.currentStatus === 'DELIVERED' ? 'bg-purple-500/20 text-purple-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {d.currentStatus.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium truncate">{d.resourceTitle}</p>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                  <span>{d.quantity}</span>
                  <span className="text-emerald-400 font-mono">OTP: {d.verificationOtp}</span>
                </p>
              </button>
            ))}
          </div>

          {/* Interactive Route Map */}
          <MapSimulation delivery={currentDelivery} />

          {/* 5-Step Pipeline & Milestone Controls */}
          <StatusStepper delivery={currentDelivery} onUpdate={handleUpdate} />

        </div>
      )}

    </div>
  );
};
