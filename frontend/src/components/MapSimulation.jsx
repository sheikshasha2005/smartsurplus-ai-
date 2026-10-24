import React from 'react';
import { MapPin, Navigation, Truck, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const MapSimulation = ({ delivery }) => {
  if (!delivery) return null;

  const { donor, recipient, transporter, currentStatus, estimatedArrivalMinutes, verificationOtp } = delivery;

  // Compute status step index
  const steps = ['SCHEDULED', 'EN_ROUTE_PICKUP', 'COLLECTED', 'IN_TRANSIT', 'DELIVERED'];
  const stepIdx = steps.indexOf(currentStatus);

  // Position driver on progress line (0% to 100%)
  const progressPercent = stepIdx === 0 ? 5 : stepIdx === 1 ? 25 : stepIdx === 2 ? 45 : stepIdx === 3 ? 75 : 98;

  return (
    <div className="bg-[#0B1320] border border-[#1E2F4D] rounded-2xl p-5 relative overflow-hidden">
      
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Live Route Telemetry</span>
          <h4 className="text-sm font-bold text-white flex items-center">
            <Navigation className="w-4 h-4 text-emerald-400 mr-1.5 animate-spin" />
            <span>Transit Tracker • {transporter?.name || 'Assigned Driver'}</span>
          </h4>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-[#131F33] px-3 py-1.5 rounded-xl border border-[#1E2F4D] text-xs">
            <span className="text-slate-400">Est. Arrival: </span>
            <span className="font-bold text-emerald-400">
              {currentStatus === 'DELIVERED' ? 'Arrived & Verified' : `~${estimatedArrivalMinutes} mins`}
            </span>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs text-amber-300 flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Handshake OTP: <strong className="font-mono text-white text-sm">{verificationOtp}</strong></span>
          </div>
        </div>
      </div>

      {/* Visual Map Canvas / Vector Canvas */}
      <div className="relative h-64 bg-gradient-to-b from-[#0E1726] to-[#0A101C] rounded-xl border border-[#1E2F4D]/80 p-4 flex flex-col justify-between overflow-hidden shadow-inner">
        
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>

        {/* Top telemetry badge */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-2"></span>
            GPS Coordinates Active (Bangalore Central)
          </span>
          <span className="font-mono text-slate-500">{transporter?.vehiclePlate || 'KA-01-MJ-4021'}</span>
        </div>

        {/* Graphical Route Pipeline */}
        <div className="relative z-10 my-auto px-4 sm:px-12">
          
          {/* Base transit line */}
          <div className="h-2 w-full bg-slate-800 rounded-full relative">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Donor Location Pin (Left) */}
          <div className="absolute left-4 sm:left-12 -top-8 text-center -translate-x-1/2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20 mx-auto">
              <MapPin className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-white mt-1 max-w-[120px] truncate">{donor?.name}</p>
            <p className="text-[9px] text-emerald-400">Donor Facility</p>
          </div>

          {/* Moving Transporter Van (Dynamic position) */}
          <div 
            className="absolute -top-11 -translate-x-1/2 transition-all duration-700 z-20"
            style={{ left: `${progressPercent}%` }}
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center shadow-xl shadow-amber-500/30 border-2 border-[#0B1320] animate-bounce">
                <Truck className="w-6 h-6" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#0B1320] ring-1 ring-emerald-500"></span>
            </div>
            <div className="bg-[#131F33] border border-[#1E2F4D] text-[10px] px-2 py-0.5 rounded-md text-white whitespace-nowrap mt-1 shadow-md text-center">
              {currentStatus.replace('_', ' ')}
            </div>
          </div>

          {/* Recipient NGO Destination Pin (Right) */}
          <div className="absolute right-4 sm:right-12 -top-8 text-center translate-x-1/2">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/20 mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-white mt-1 max-w-[120px] truncate">{recipient?.name}</p>
            <p className="text-[9px] text-cyan-400">Recipient Shelter</p>
          </div>

        </div>

        {/* Bottom address details */}
        <div className="relative z-10 grid grid-cols-2 gap-4 text-xs text-slate-300 pt-3 border-t border-[#1E2F4D]/50">
          <div>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Pickup Origin</span>
            <p className="text-white font-medium truncate">{donor?.address}</p>
            <p className="text-[11px] text-slate-400">{donor?.phone}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Dropoff Destination</span>
            <p className="text-white font-medium truncate">{recipient?.address}</p>
            <p className="text-[11px] text-slate-400">{recipient?.phone}</p>
          </div>
        </div>

      </div>

    </div>
  );
};
