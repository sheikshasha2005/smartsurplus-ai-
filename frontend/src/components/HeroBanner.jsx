import React from 'react';
import { Sparkles, Utensils, Leaf, Users, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';

export const HeroBanner = ({ impactData, onOpenDonate, onExploreMatches }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#131F33] to-[#0D1624] border border-[#1E2F4D] p-6 sm:p-10 mb-8 shadow-2xl">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-10 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multi-Factor AI Matching Engine • Active</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Zero-Waste Surplus Rescue, <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Powered by AI</span>
            </h1>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              SmartSurplus AI connects restaurants, hostels, and supermarkets with verified shelters and food banks. Real-time expiry scoring, distance optimization, and automated pickup logistics prevent edible food from reaching landfills.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={onOpenDonate}
                className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
              >
                <span>Post Surplus Resource</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onExploreMatches}
                className="flex items-center space-x-2 bg-[#1E2F4D]/80 hover:bg-[#1E2F4D] text-slate-200 font-medium text-sm px-4 py-2.5 rounded-xl border border-slate-700 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Test AI Matchmaker</span>
              </button>
            </div>
          </div>

          {/* Quick verification pill */}
          <div className="w-full lg:w-auto bg-[#0B1320]/80 border border-[#1E2F4D] rounded-2xl p-4 flex flex-col gap-3 min-w-[260px]">
            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>100% Verified Community Shelters</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <HeartHandshake className="w-5 h-5 text-cyan-400 flex-shrink-0" />
              <span>Digital OTP Handshake for Pickups</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <Leaf className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Real-Time Carbon Offset Analytics</span>
            </div>
          </div>
        </div>

        {/* 4 Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#1E2F4D]/70">
          
          <div className="bg-[#0B1320]/60 border border-[#1E2F4D]/60 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Surplus Rescued</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              {(impactData?.totalDivertedKg ?? 0).toLocaleString()} <span className="text-sm font-normal text-slate-400">kg</span>
            </p>
            <p className="text-[11px] text-emerald-400 mt-1 font-medium flex items-center">
              <span>Live tracked surplus volume</span>
            </p>
          </div>

          <div className="bg-[#0B1320]/60 border border-[#1E2F4D]/60 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Meals Provided</span>
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                <HeartHandshake className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              {(impactData?.totalMealsProvided ?? 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-cyan-400 mt-1 font-medium">
              <span>Estimated portions (~2.5/kg)</span>
            </p>
          </div>

          <div className="bg-[#0B1320]/60 border border-[#1E2F4D]/60 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">GHG CO₂ Averted</span>
              <div className="w-7 h-7 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
                <Leaf className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              {((impactData?.co2AvoidedKg ?? 0) / 1000).toFixed(2)} <span className="text-sm font-normal text-slate-400">tons</span>
            </p>
            <p className="text-[11px] text-teal-400 mt-1 font-medium">
              <span>Methane emissions saved</span>
            </p>
          </div>

          <div className="bg-[#0B1320]/60 border border-[#1E2F4D]/60 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Active Partners</span>
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              {impactData?.activeNGOsCount ?? 0} <span className="text-sm font-normal text-slate-400">Shelters</span>
            </p>
            <p className="text-[11px] text-purple-400 mt-1 font-medium">
              <span>&amp; {impactData?.activeDonorsCount ?? 0} commercial donors</span>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
