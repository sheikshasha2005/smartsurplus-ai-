import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Layers, 
  CheckCircle2, 
  ArrowRight, 
  Sliders, 
  Cpu, 
  ThermometerSnowflake,
  Truck
} from 'lucide-react';
import { api } from '../services/api';

export const AIMatchmaker = ({ onNavigateToDeliveries }) => {
  const [resources, setResources] = useState([]);
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      const res = await api.getSurplusList();
      if (res && res.success && res.data.length > 0) {
        setResources(res.data);
        setSelectedResourceId(res.data[0].id);
        fetchMatchesForResource(res.data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMatchesForResource = async (id) => {
    setLoading(true);
    try {
      const res = await api.getAIMatches(id);
      if (res && res.success) {
        setMatchResult(res);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleResourceChange = (id) => {
    setSelectedResourceId(id);
    fetchMatchesForResource(id);
  };

  const handleClaim = async (candidate) => {
    setDispatching(true);
    try {
      const res = await api.claimSurplus(selectedResourceId);
      if (res && res.success) {
        if (onNavigateToDeliveries) onNavigateToDeliveries();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDispatching(false);
    }
  };

  const selectedResource = resources.find(r => r.id === selectedResourceId);
  const recommendations = matchResult?.recommendations || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title & Engine Specs Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>FastAPI + Scikit-Learn Recommendation Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            AI Recipient Recommendation Workbench
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Real-time scoring using Haversine travel distance, shelf-life decay, cold-chain compatibility, and shelter demand capacity.
          </p>
        </div>

        {/* Engine status pill */}
        <div className="bg-[#0B1320] border border-cyan-500/30 rounded-xl p-3 text-xs text-slate-300">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Inference Engine</span>
          <span className="text-emerald-400 font-bold flex items-center mt-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span>
            {matchResult?.source
              ? `${matchResult.source}${matchResult.latencyMs != null ? ` (${matchResult.latencyMs}ms)` : ''}`
              : 'Ready'}
          </span>
        </div>
      </div>

      {/* Resource Selector Carousel / Strip */}
      <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-6 space-y-4">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
          Select Surplus Resource to Analyze
        </label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {resources.map(r => (
            <button
              key={r.id}
              onClick={() => handleResourceChange(r.id)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                selectedResourceId === r.id
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-white ring-1 ring-cyan-500/30'
                  : 'bg-[#0B1320] border-[#1E2F4D] text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-semibold text-emerald-400">{r.category}</span>
                <span className="font-bold text-white">{r.expiryHours}h shelf-life</span>
              </div>
              <p className="text-xs font-bold text-white truncate">{r.title}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{r.quantity} {r.unit} • {r.donorName}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Analysis Grid */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm font-semibold text-slate-200">Evaluating multi-factor distance and urgency models...</p>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="p-12 text-center text-slate-400">No matching organizations available.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Top Match Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-[#131F33] to-[#0D1624] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
              
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center space-x-2">
                  <span className="text-xs px-3 py-1 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    Highest Ranked Recipient
                  </span>
                  <span className="text-xs text-slate-400">Rank #1</span>
                </div>
                
                <div className="flex items-center space-x-2 bg-[#0B1320] px-4 py-2 rounded-2xl border border-cyan-500/30">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-slate-400">Match Confidence:</span>
                  <span className="text-xl font-black bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    {recommendations[0]?.match_score}%
                  </span>
                </div>
              </div>

              <h2 className="text-2xl font-extrabold text-white font-heading">
                {recommendations[0]?.ngo_name}
              </h2>
              <p className="text-xs text-slate-400 flex items-center mt-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                <span>Transit Distance: {recommendations[0]?.distance_km} km • Estimated ETA: ~{recommendations[0]?.estimated_eta_minutes} mins</span>
              </p>

              {/* Explainable Reasoning Strip */}
              <div className="mt-5 p-4 rounded-xl bg-[#0B1320]/80 border border-slate-700/60">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  AI Recommendation Rationale
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {recommendations[0]?.ai_rationale}
                </p>
              </div>

              {/* Multi-Factor Feature Scores */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-[#0B1320] p-3 rounded-xl border border-[#1E2F4D]">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Distance Fit</span>
                  <span className="text-base font-extrabold text-cyan-400">{recommendations[0]?.distance_score}%</span>
                </div>
                <div className="bg-[#0B1320] p-3 rounded-xl border border-[#1E2F4D]">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Urgency Fit</span>
                  <span className="text-base font-extrabold text-amber-400">{recommendations[0]?.urgency_level}</span>
                </div>
                <div className="bg-[#0B1320] p-3 rounded-xl border border-[#1E2F4D]">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Demand Fit</span>
                  <span className="text-base font-extrabold text-emerald-400">{recommendations[0]?.capacity_fit_score}%</span>
                </div>
                <div className="bg-[#0B1320] p-3 rounded-xl border border-[#1E2F4D]">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Reliability</span>
                  <span className="text-base font-extrabold text-purple-400">{recommendations[0]?.historical_reliability}%</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => handleClaim(recommendations[0])}
                  disabled={dispatching}
                  className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>{dispatching ? 'Assigning Logistics...' : 'Confirm AI Match & Assign Pickup'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

          {/* Right Column: Candidate Leaderboard */}
          <div className="space-y-4">
            <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wider text-slate-300">
                Evaluated Recipient Ranking ({recommendations.length})
              </h3>
              
              <div className="space-y-3">
                {recommendations.map((c, i) => (
                  <div
                    key={c.ngo_id || i}
                    className="p-3.5 rounded-xl bg-[#0B1320] border border-[#1E2F4D] flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-white truncate max-w-[160px]">{c.ngo_name}</span>
                      <span className="text-xs font-black text-cyan-400">{c.match_score}%</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {c.distance_km} km away • {c.estimated_eta_minutes}m transit
                    </p>
                    <div className="mt-2 pt-2 border-t border-[#1E2F4D]/50 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="text-emerald-400 font-semibold">{c.recommended_action?.replace('_', ' ')}</span>
                      <span>Reliability: {c.historical_reliability}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
