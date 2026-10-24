import React, { useState } from 'react';
import { 
  X, 
  PlusCircle, 
  Sparkles, 
  Clock, 
  MapPin, 
  Package, 
  Utensils, 
  ThermometerSnowflake, 
  AlertTriangle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const DonateSurplusModal = ({ isOpen, onClose, onCreated }) => {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: 'Surplus Catering Buffet Meals (Curry, Rice & Flatbreads)',
    category: 'Cooked Meals',
    quantity: 45,
    unit: 'portions',
    approxWeightKg: 22,
    expiryHours: 3.5,
    isPerishable: true,
    storageNeeded: 'Thermal Insulated Warmer',
    specialInstructions: 'Prepared fresh 2 hours ago. Stored in temperature-controlled cambro containers.',
    address: user?.location?.address || 'MG Road Commercial Center, Bengaluru',
    lat: user?.location?.lat || 12.9716,
    lng: user?.location?.lng || 77.5946
  });

  const [submitting, setSubmitting] = useState(false);
  const [previewScore, setPreviewScore] = useState(null);

  if (!isOpen) return null;

  const categories = [
    { name: 'Cooked Meals', icon: '🍲', desc: 'Prepared hot or cold meals' },
    { name: 'Fresh Produce', icon: '🥦', desc: 'Vegetables, fruits & greens' },
    { name: 'Bakery & Dairy', icon: '🥖', desc: 'Breads, pastries & milk' },
    { name: 'Dry Rations', icon: '🌾', desc: 'Rice, lentils, flour & grains' },
    { name: 'Non-Food Essentials', icon: '📦', desc: 'Utensils, blankets & supplies' }
  ];

  const handleSimulateAI = () => {
    // Immediate reactive AI preview
    const exp = Number(formData.expiryHours);
    let base = 96.5;
    if (exp <= 3) base = 98.2;
    else if (exp <= 8) base = 94.0;
    else base = 89.5;
    setPreviewScore(base);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        approxWeightKg: Number(formData.approxWeightKg),
        expiryHours: Number(formData.expiryHours),
        isPerishable: formData.isPerishable,
        storageNeeded: formData.storageNeeded,
        specialInstructions: formData.specialInstructions,
        donorLocation: {
          address: formData.address,
          lat: Number(formData.lat),
          lng: Number(formData.lng)
        }
      };

      const res = await api.createSurplus(payload);
      if (res && res.success) {
        if (onCreated) onCreated(res.data);
        onClose();
      }
    } catch (e) {
      console.error('Failed to submit surplus:', e);
    } finally {
      setSubmitting(false);
    }
  };

  const isUrgent = Number(formData.expiryHours) <= 4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="bg-[#131F33] border border-[#1E2F4D] rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-[#1E2F4D] flex items-center justify-between sticky top-0 bg-[#131F33]/90 backdrop-blur-md z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <PlusCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white font-heading">Post Surplus Donation</h2>
              <p className="text-xs text-slate-400">AI will automatically analyze and recommend the nearest verified shelter</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Resource Title / Description</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              placeholder="e.g. 50 Portions Veg Biryani & Paneer Curry"
            />
          </div>

          {/* Category Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Select Category</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setFormData({ ...formData, category: c.name })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    formData.category === c.name
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-white ring-1 ring-emerald-500/30'
                      : 'bg-[#0B1320] border-[#1E2F4D] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-lg block mb-0.5">{c.icon}</span>
                  <span className="text-xs font-bold block text-white">{c.name}</span>
                  <span className="text-[10px] text-slate-400 block truncate">{c.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity, Unit & Weight */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Quantity</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Unit</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="portions">portions</option>
                <option value="kg">kg</option>
                <option value="packs">packs</option>
                <option value="boxes">boxes</option>
                <option value="liters">liters</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Approx Weight (kg)</label>
              <input
                type="number"
                min="1"
                value={formData.approxWeightKg}
                onChange={(e) => setFormData({ ...formData, approxWeightKg: e.target.value })}
                className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Shelf Life & Expiry Slider with Urgency feedback */}
          <div className="p-4 rounded-2xl bg-[#0B1320] border border-[#1E2F4D]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-200 flex items-center">
                <Clock className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                Remaining Shelf-Life / Safe Consumption Window
              </label>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isUrgent ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {formData.expiryHours} Hours {isUrgent && '• HIGH URGENCY'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="48"
              step="0.5"
              value={formData.expiryHours}
              onChange={(e) => setFormData({ ...formData, expiryHours: e.target.value })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>1 hr (Buffet leftovers)</span>
              <span>12 hrs</span>
              <span>24 hrs</span>
              <span>48 hrs (Produce/Bakery)</span>
            </div>
          </div>

          {/* Storage Requirement */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Storage / Handling Requirements</label>
            <input
              type="text"
              value={formData.storageNeeded}
              onChange={(e) => setFormData({ ...formData, storageNeeded: e.target.value })}
              placeholder="e.g. Refrigerated / Cold storage required / Thermal insulated"
              className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Pickup Address */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Pickup Address</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-[#0B1320] border border-[#1E2F4D] rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* AI Pre-scoring simulation strip */}
          <div className="bg-[#12223D] border border-cyan-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <div>
                <p className="text-xs font-bold text-white">AI Real-Time Optimization Engine</p>
                <p className="text-[11px] text-slate-400">
                  {previewScore ? `Simulated match confidence: ${previewScore}%` : 'Calculates Haversine distance & urgency ranking instantly'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSimulateAI}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 transition-colors"
            >
              Simulate Match
            </button>
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{submitting ? 'Optimizing & Posting...' : 'Post Surplus & Trigger AI Match'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
