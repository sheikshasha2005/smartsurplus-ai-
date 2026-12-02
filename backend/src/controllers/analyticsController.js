const store = require('../services/store');

const CATEGORY_COLORS = {
  'Cooked Meals': '#10B981',
  'Fresh Produce': '#06B6D4',
  'Bakery & Dairy': '#F59E0B',
  'Dry Rations': '#8B5CF6',
  'Packaged Goods': '#EC4899',
  'Non-Food Essentials': '#64748B'
};

const getImpactOverview = (req, res) => {
  // Compute metrics strictly from live surplus resources & user records
  const totalDivertedKg = store.surplusResources.reduce(
    (acc, curr) => acc + (Number(curr.approxWeightKg) || 0),
    0
  );

  // Conversion factors: ~2.5 portions/kg, ~2.5 kg CO2e saved per kg diverted (FAO estimate)
  const totalMealsProvided = Math.round(totalDivertedKg * 2.5);
  const co2AvoidedKg = Math.round(totalDivertedKg * 2.5);

  const donors = store.users.filter(u => u.role === 'donor');
  const ngos = store.users.filter(u => u.role === 'ngo');

  // Dynamic category breakdown with true percentages
  const categoryTotals = {};
  store.surplusResources.forEach(r => {
    const kg = Number(r.approxWeightKg) || 0;
    categoryTotals[r.category] = (categoryTotals[r.category] || 0) + kg;
  });

  const sumKg = Object.values(categoryTotals).reduce((a, b) => a + b, 0) || 1;
  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([name, value]) => ({
      name,
      value: Math.round(value),
      color: CATEGORY_COLORS[name] || '#10B981',
      percentage: Math.round((value / sumKg) * 100)
    }))
    .sort((a, b) => b.value - a.value);

  // Group resources by creation month for trend chart (plus live total in current month)
  const monthBuckets = {};
  store.surplusResources.forEach(r => {
    const d = new Date(r.createdAt || Date.now());
    const label = d.toLocaleString('en-US', { month: 'short' });
    monthBuckets[label] = (monthBuckets[label] || 0) + (Number(r.approxWeightKg) || 0);
  });
  const monthlyTrends = Object.entries(monthBuckets).map(([month, kg]) => ({
    month,
    kgDiverted: Math.round(kg),
    mealsServed: Math.round(kg * 2.5),
    co2Saved: Math.round(kg * 2.5)
  }));

  // Compute Top Donors dynamically from live surplusResources + donor user records
  const donorLiveKg = {};
  const donorLiveCount = {};
  store.surplusResources.forEach(r => {
    donorLiveKg[r.donorId] = (donorLiveKg[r.donorId] || 0) + (Number(r.approxWeightKg) || 0);
    donorLiveCount[r.donorId] = (donorLiveCount[r.donorId] || 0) + 1;
  });

  const topDonors = donors
    .map(d => {
      const kg = donorLiveKg[d.id] || 0;
      const count = donorLiveCount[d.id] || 0;
      return {
        name: d.name,
        donations: count,
        kgDiverted: Math.round(kg),
        badge: kg >= 100 ? 'Top Contributor' : 'Verified Donor'
      };
    })
    .sort((a, b) => b.kgDiverted - a.kgDiverted);

  const topRecipients = ngos
    .map(n => ({
      name: n.name,
      beneficiaries: n.dailyDemandCapacity || 0,
      mealsDistributed: n.mealsReceived || 0,
      rating: n.reliabilityRating || 4.5
    }))
    .sort((a, b) => b.mealsDistributed - a.mealsDistributed);

  res.json({
    success: true,
    data: {
      totalDivertedKg: Math.round(totalDivertedKg),
      totalMealsProvided,
      co2AvoidedKg,
      activeNGOsCount: ngos.length,
      activeDonorsCount: donors.length,
      activePickupsCount: store.deliveries.filter(d => d.currentStatus !== 'DELIVERED').length,
      categoryBreakdown,
      monthlyTrends,
      topDonors,
      topRecipients
    }
  });
};

const getNotifications = (req, res) => {
  res.json({ success: true, count: store.notifications.length, data: store.notifications });
};

const markNotificationRead = (req, res) => {
  const notif = store.notifications.find(n => n.id === req.params.id);
  if (notif) notif.read = true;
  res.json({ success: true, data: notif });
};

module.exports = {
  getImpactOverview,
  getNotifications,
  markNotificationRead
};
