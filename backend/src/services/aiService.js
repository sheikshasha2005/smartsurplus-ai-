const axios = require('axios');
const store = require('./store');

// Haversine formula in Node.js for fallback
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

const matchWithAI = async (resource, candidates = null) => {
  const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
  const targetCandidates = candidates || store.getNgoCandidates();

  // Prepare payload for FastAPI
  const payload = {
    resource: {
      id: resource.id || resource._id || 'res_temp',
      title: resource.title || 'Surplus Item',
      category: resource.category || 'Cooked Meals',
      quantity: Number(resource.quantity) || 50,
      unit: resource.unit || 'portions',
      expiry_hours: Number(resource.expiryHours) || 4.0,
      is_perishable: resource.isPerishable !== false,
      location: {
        lat: resource.donorLocation?.lat || 12.9716,
        lng: resource.donorLocation?.lng || 77.5946,
        address: resource.donorLocation?.address || 'Donor Location'
      },
      storage_needed: resource.storageNeeded || 'Room Temp'
    },
    candidates: targetCandidates.map(c => ({
      id: c.id || c._id,
      name: c.name,
      contact: c.phone || '',
      location: {
        lat: c.location?.lat || 12.9716,
        lng: c.location?.lng || 77.5946,
        address: c.location?.address || ''
      },
      accepted_categories: c.acceptedCategories || ['Cooked Meals', 'Fresh Produce'],
      daily_demand_capacity: Number(c.dailyDemandCapacity) || 100,
      has_cold_storage: Boolean(c.hasColdStorage),
      reliability_rating: Number(c.reliabilityRating) || 4.8,
      verified: Boolean(c.verified)
    }))
  };

  const startMs = Date.now();
  try {
    const response = await axios.post(`${aiServiceUrl}/api/match/recommend`, payload, {
      timeout: 4000
    });
    if (response.data && response.data.success) {
      return {
        source: `Python FastAPI (${response.data.model_type || 'Scikit-Learn GradientBoostingRegressor'})`,
        latencyMs: response.data.inference_ms ?? (Date.now() - startMs),
        recommendations: response.data.recommendations,
        top_match: response.data.top_match
      };
    }
  } catch (err) {
    console.warn(`[AI Service Call] FastAPI unreachable at ${aiServiceUrl} (${err.message}). Using local Node heuristic fallback.`);
  }

  // Resilient Node Heuristic / ML-derived fallback matcher
  const donorLat = payload.resource.location.lat;
  const donorLng = payload.resource.location.lng;
  const expHours = payload.resource.expiry_hours;
  const cat = payload.resource.category;
  const qty = payload.resource.quantity;

  const scored = targetCandidates.map(ngo => {
    const ngoLat = ngo.location?.lat || 12.9716;
    const ngoLng = ngo.location?.lng || 77.5946;
    const dist = calculateDistance(donorLat, donorLng, ngoLat, ngoLng);
    const eta = Math.max(10, Math.round((dist / 25) * 60 + 10));

    // Distance Score
    let distScore = Math.max(0, Math.min(100, 100 * (1 - dist / 30)));
    if (expHours < 3 && dist > 10) distScore *= 0.4;

    // Category Score
    const accepted = ngo.acceptedCategories || [];
    let catScore = accepted.includes(cat) ? 95 : 20;
    if (cat.includes('Cooked') || cat.includes('Dairy')) {
      if (ngo.hasColdStorage) catScore = 100;
      else catScore = Math.min(catScore, 65);
    }

    // Capacity Score
    const cap = ngo.dailyDemandCapacity || 100;
    const ratio = qty / cap;
    let capScore = (ratio >= 0.3 && ratio <= 1.0) ? 98 : Math.max(40, 95 - Math.abs(1 - ratio) * 40);

    // Urgency Score
    let urgScore = Math.min(100, (100 / (1 + 0.1 * expHours)) * 1.3);

    // Reliability
    const relScore = ((ngo.reliabilityRating || 4.5) / 5) * 100;

    const total = distScore * 0.3 + catScore * 0.25 + capScore * 0.2 + urgScore * 0.15 + relScore * 0.1;
    const finalScore = Math.round(Math.min(99.2, Math.max(20, total)) * 10) / 10;

    const reasons = [
      `Distance: ${dist} km (~${eta} mins travel)`,
      ngo.hasColdStorage ? 'Cold storage available' : 'Standard ambient storage',
      `Fulfillment rating: ${ngo.reliabilityRating || 4.8}/5.0`
    ];

    return {
      ngo_id: ngo.id || ngo._id,
      ngo_name: ngo.name,
      match_score: finalScore,
      distance_km: dist,
      estimated_eta_minutes: eta,
      urgency_level: expHours <= 4 ? 'CRITICAL' : (expHours <= 12 ? 'HIGH' : 'NORMAL'),
      category_match_score: catScore,
      capacity_fit_score: Math.round(capScore),
      distance_score: Math.round(distScore),
      historical_reliability: Math.round(relScore),
      ai_rationale: reasons.join(' • '),
      recommended_action: finalScore >= 85 ? 'PRIORITY_DISPATCH' : 'SUITABLE_RECIPIENT'
    };
  });

  scored.sort((a, b) => b.match_score - a.match_score);

  return {
    source: 'Node.js Heuristic Fallback (FastAPI Offline)',
    latencyMs: Date.now() - startMs,
    recommendations: scored,
    top_match: scored[0] || null
  };
};

module.exports = { matchWithAI, calculateDistance };
