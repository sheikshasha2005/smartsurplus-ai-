import React from 'react';
import { 
  Clock, 
  MapPin, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Package, 
  Truck, 
  ThermometerSnowflake,
  ExternalLink
} from 'lucide-react';

export const SurplusCard = ({ resource, onSelectForMatch, onClaim, userRole }) => {
  const getCategoryTheme = (category) => {
    switch (category) {
      case 'Cooked Meals':
        return { badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', icon: '🍲' };
      case 'Fresh Produce':
        return { badge: 'bg-teal-500/15 text-teal-300 border-teal-500/30', icon: '🥦' };
      case 'Bakery & Dairy':
        return { badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', icon: '🥖' };
      case 'Dry Rations':
        return { badge: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30', icon: '🌾' };
      default:
        return { badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30', icon: '📦' };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return { label: 'Available', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'MATCHED':
        return { label: 'AI Matched', bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case 'CLAIMED':
        return { label: 'Claimed • Pickup Pending', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      case 'IN_TRANSIT':
        return { label: 'In Transit', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
      case 'DELIVERED':
        return { label: 'Delivered & Distributed', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
      default:
        return { label: status, bg: 'bg-slate-700 text-slate-300 border-slate-600' };
    }
  };

  const catTheme = getCategoryTheme(resource.category);
  const statusBadge = getStatusBadge(resource.status);
  const isUrgent = resource.expiryHours <= 4;

  return (
    <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-5 hover:border-emerald-500/30 transition-all duration-200 flex flex-col justify-between shadow-lg hover:shadow-emerald-500/5 group">
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium border flex items-center space-x-1 ${catTheme.badge}`}>
              <span>{catTheme.icon}</span>
              <span>{resource.category}</span>
            </span>
            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${statusBadge.bg}`}>
              {statusBadge.label}
            </span>
          </div>

          {resource.aiMatchScore && (
            <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>{resource.aiMatchScore}% Match</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
          {resource.title}
        </h3>

        {/* Quantity & Donor Details */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-300">
          <div className="bg-[#0B1320] p-2 rounded-lg border border-[#1E2F4D]/50">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Quantity</span>
            <span className="font-bold text-white text-sm">
              {resource.quantity} <span className="text-xs font-normal text-slate-300">{resource.unit}</span>
            </span>
          </div>

          <div className={`p-2 rounded-lg border ${isUrgent ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-[#0B1320] border-[#1E2F4D]/50'}`}>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              Shelf-Life
            </span>
            <span className="font-bold text-sm">
              {resource.expiryHours} <span className="text-xs font-normal">hrs</span>
            </span>
          </div>
        </div>

        {/* Donor & Location Info */}
        <div className="mt-3 space-y-1.5 text-xs text-slate-400">
          <p className="flex items-start">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1.5 mt-0.5 flex-shrink-0" />
            <span className="truncate">{resource.donorLocation?.address || 'Bengaluru'}</span>
          </p>
          <p className="text-[11px] text-slate-400 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
            Donor: <span className="text-slate-200 ml-1 font-medium">{resource.donorName}</span>
          </p>
          {resource.storageNeeded && (
            <p className="text-[11px] text-slate-400 flex items-center">
              <ThermometerSnowflake className="w-3 h-3 mr-1.5 text-cyan-400" />
              <span>Storage: {resource.storageNeeded}</span>
            </p>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-3 border-t border-[#1E2F4D]/70 flex items-center justify-between gap-2">
        <button
          onClick={() => onSelectForMatch(resource)}
          className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-medium bg-[#1E2F4D]/80 hover:bg-[#1E2F4D] text-cyan-300 hover:text-white border border-cyan-500/20 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>AI Recommendations</span>
        </button>

        {userRole === 'ngo' && resource.status === 'AVAILABLE' && (
          <button
            onClick={() => onClaim(resource)}
            className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/20 transition-all"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Claim & Pickup</span>
          </button>
        )}
      </div>
    </div>
  );
};
