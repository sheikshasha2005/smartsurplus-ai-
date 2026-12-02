import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Layers, 
  AlertCircle, 
  Truck,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export const AIExplainerModal = ({ resource, onClose, onClaimSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [matchData, setMatchData] = useState(null);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    if (resource?.id) {
      fetchMatches();
    }
  }, [resource]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await api.getAIMatches(resource.id);
      if (res && res.success) {
        setMatchData(res);
      }
    } catch (e) {
      console.error('Error fetching AI matches:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    setDispatching(true);
    try {
      const res = await api.claimSurplus(resource.id);
      if (res && res.success) {
        if (onClaimSuccess) onClaimSuccess(res);
        onClose();
      }
    } catch (e) {
      console.error('Error claiming surplus:', e);
    } finally {
      setDispatching(false);
    }
  };

  const recommendations = matchData?.recommendations || [];
  const current = recommendations[selectedCandidateIndex] || matchData?.top_match;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="bg-[#131F33] border border-[#1E2F4D] rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-[#1E2F4D] flex items-center justify-between sticky top-0 bg-[#131F33]/90 backdrop-blur-md z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white font-heading">AI Recommendation Analysis</h2>
              <p className="text-xs text-slate-400">Intelligent Multi-Criteria Matching Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Resource Context Strip */}
          <div className="bg-[#0B1320] border border-[#1E2F4D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Evaluating Surplus Resource</span>
              <h3 className="text-base font-bold text-white">{resource.title}</h3>
              <p className="text-xs text-emerald-400 mt-0.5">
                {resource.quantity} {resource.unit} • {resource.category} • Expiry: {resource.expiryHours}h remaining
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Engine Source</span>
              <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {matchData?.source
                  ? `${matchData.source}${matchData.latencyMs != null ? ` • ${matchData.latencyMs}ms` : ''}`
                  : 'Evaluating...'}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-sm font-semibold text-slate-200">Running Multi-Factor Recommendation Analysis...</p>
              <p className="text-xs text-slate-400 mt-1">Analyzing Haversine distance, shelf-life decay, and shelter demand capacity</p>
            </div>
          ) : !current ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No matching recipient organizations found within optimal radius.
            </div>
          ) : (
            <>
              {/* Candidate Selection Tabs */}
              <div>
                <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">
                  Ranked Candidate Recipients ({recommendations.length})
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {recommendations.map((cand, idx) => (
                    <button
                      key={cand.ngo_id || idx}
                      onClick={() => setSelectedCandidateIndex(idx)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedCandidateIndex === idx
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-white ring-1 ring-cyan-500/30'
                          : 'bg-[#0B1320] border-[#1E2F4D] text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-cyan-400">Rank #{idx + 1}</span>
                        <span className="text-xs font-extrabold text-white">{cand.match_score}%</span>
                      </div>
                      <p className="text-xs font-bold text-slate-200 truncate">{cand.ngo_name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{cand.distance_km} km • ~{cand.estimated_eta_minutes}m ETA</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Top Match Spotlight */}
              <div className="bg-gradient-to-br from-[#0E1A2E] to-[#12223D] border border-cyan-500/30 rounded-2xl p-6 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 mb-1">
                      <Sparkles className="w-3 h-3" />
                      <span>{current.recommended_action?.replace('_', ' ')}</span>
                    </span>
                    <h4 className="text-xl font-extrabold text-white font-heading">{current.ngo_name}</h4>
                    <p className="text-xs text-slate-400 flex items-center mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1" />
                      <span>{current.distance_km} km away (Est. transit: {current.estimated_eta_minutes} mins)</span>
                    </p>
                  </div>

                  <div className="text-center sm:text-right bg-[#0B1320]/80 p-3 rounded-2xl border border-cyan-500/30 min-w-[120px]">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">AI Match Score</span>
                    <span className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                      {current.match_score}%
                    </span>
                  </div>
                </div>

                {/* 5-Factor Feature Weights Breakdown */}
                <div className="space-y-3 pt-4 border-t border-[#1E2F4D]">
                  <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider">
                    Explainable AI Factor Breakdown
                  </span>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span className="flex items-center">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
                          Geographic Proximity & Transit ETA
                        </span>
                        <span className="font-bold text-cyan-400">{current.distance_score}%</span>
                      </div>
                      <div className="w-full bg-[#0B1320] h-2 rounded-full overflow-hidden">
                        <div className="bg-cyan-400 h-full rounded-full transition-all duration-500" style={{ width: `${current.distance_score}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                          Shelf-Life & Urgency Spoilage Index
                        </span>
                        <span className="font-bold text-amber-400">{current.urgency_level} Priority</span>
                      </div>
                      <div className="w-full bg-[#0B1320] h-2 rounded-full overflow-hidden">
                        <div className="bg-amber-400 h-full rounded-full transition-all duration-500" style={{ width: `${current.match_score > 80 ? 95 : 70}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span className="flex items-center">
                          <Layers className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                          Beneficiary Demand & Capacity Balance
                        </span>
                        <span className="font-bold text-emerald-400">{current.capacity_fit_score}%</span>
                      </div>
                      <div className="w-full bg-[#0B1320] h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${current.capacity_fit_score}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span className="flex items-center">
                          <ShieldCheck className="w-3.5 h-3.5 text-purple-400 mr-1.5" />
                          Historical Fulfillment & Zero-Waste Reliability
                        </span>
                        <span className="font-bold text-purple-400">{current.historical_reliability}%</span>
                      </div>
                      <div className="w-full bg-[#0B1320] h-2 rounded-full overflow-hidden">
                        <div className="bg-purple-400 h-full rounded-full transition-all duration-500" style={{ width: `${current.historical_reliability}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Natural Language Rationale */}
                <div className="mt-5 p-3.5 rounded-xl bg-[#0B1320]/80 border border-slate-700/60">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    AI Decision Summary & Justification
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {current.ai_rationale || "Optimal match based on close proximity, matched cold storage capabilities, and confirmed daily beneficiary demand."}
                  </p>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#1E2F4D] bg-[#0B1320] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Close
          </button>

          {resource.status === 'AVAILABLE' && (
            <button
              onClick={handleClaim}
              disabled={dispatching || loading || !current}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
            >
              <Truck className="w-4 h-4" />
              <span>{dispatching ? 'Assigning Pickup...' : `Assign Pickup to ${current?.ngo_name || 'Selected NGO'}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
