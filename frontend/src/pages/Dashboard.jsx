import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Search, 
  Filter, 
  Sparkles, 
  CheckCircle, 
  Layers, 
  MapPin, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { HeroBanner } from '../components/HeroBanner';
import { SurplusCard } from '../components/SurplusCard';
import { AIExplainerModal } from '../components/AIExplainerModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const Dashboard = ({ onOpenDonate, onNavigateToMatchmaker, onNavigateToDeliveries }) => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [impactData, setImpactData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Active resource for AI explainer modal
  const [selectedResource, setSelectedResource] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resList, impactRes] = await Promise.all([
        api.getSurplusList(),
        api.getImpact()
      ]);
      if (resList && resList.success) setResources(resList.data);
      if (impactRes && impactRes.success) setImpactData(impactRes.data);
    } catch (e) {
      console.error('Error fetching dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (resource) => {
    try {
      const res = await api.claimSurplus(resource.id);
      if (res && res.success) {
        fetchData();
        // optionally navigate to deliveries
        if (onNavigateToDeliveries) onNavigateToDeliveries();
      }
    } catch (e) {
      console.error('Claim error:', e);
    }
  };

  const categories = ['All', 'Cooked Meals', 'Fresh Produce', 'Bakery & Dairy', 'Dry Rations'];
  const statuses = ['All', 'AVAILABLE', 'MATCHED', 'CLAIMED', 'DELIVERED'];

  const filteredResources = resources.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.donorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Hero section with impact statistics */}
      <HeroBanner
        impactData={impactData}
        onOpenDonate={onOpenDonate}
        onExploreMatches={onNavigateToMatchmaker}
      />

      {/* Role Context Bar */}
      <div className="bg-[#131F33] border border-[#1E2F4D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
            {user?.role === 'donor' ? '🍽️' : user?.role === 'ngo' ? '🏢' : user?.role === 'volunteer' ? '🚚' : '🛡️'}
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Current View Perspective:</span>
            <p className="text-sm font-bold text-white">
              {user?.name} <span className="text-xs text-emerald-400 ml-1">({user?.organizationType})</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {user?.role === 'donor' && (
            <button
              onClick={onOpenDonate}
              className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md shadow-emerald-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Surplus</span>
            </button>
          )}

          {user?.role === 'ngo' && (
            <span className="text-xs px-3 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium">
              Daily Demand Capacity: {user?.dailyDemandCapacity || 80} portions
            </span>
          )}

          <button
            onClick={fetchData}
            className="p-2 rounded-xl bg-[#0B1320] border border-[#1E2F4D] text-slate-400 hover:text-white transition-colors"
            title="Refresh Feed"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feed Filters & Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === c
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                    : 'bg-[#131F33] border border-[#1E2F4D] text-slate-400 hover:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Search bar & Status filter */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search food or donor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#131F33] border border-[#1E2F4D] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-[#131F33] border border-[#1E2F4D] rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              {statuses.map(s => (
                <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Surplus Resource Cards Grid */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-slate-400 font-medium">Loading Real-Time Surplus Resource Feed...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#131F33]/50 border border-[#1E2F4D] text-slate-400">
            <Layers className="w-8 h-8 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-300">No surplus donations match current filters.</p>
            <p className="text-xs text-slate-500 mt-1">Try selecting another category or post a new donation.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredResources.map(resource => (
              <SurplusCard
                key={resource.id}
                resource={resource}
                userRole={user?.role}
                onSelectForMatch={(r) => setSelectedResource(r)}
                onClaim={handleClaim}
              />
            ))}
          </div>
        )}
      </div>

      {/* AI Explainer Modal */}
      {selectedResource && (
        <AIExplainerModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onClaimSuccess={() => {
            fetchData();
            if (onNavigateToDeliveries) onNavigateToDeliveries();
          }}
        />
      )}

    </div>
  );
};
