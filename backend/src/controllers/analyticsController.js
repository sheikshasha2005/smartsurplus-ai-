const store = require('../services/store');

const getImpactOverview = (req, res) => {
  // Aggregate real stats from stored resources and base historical impact
  const totalResources = store.surplusResources.length;
  const totalDeliveries = store.deliveries.length;

  const currentDivertedKg = store.surplusResources.reduce((acc, curr) => acc + (curr.approxWeightKg || 0), 0);
  const baseHistoricalKg = 4250;
  const totalDivertedKg = baseHistoricalKg + currentDivertedKg;

  // 1 kg food rescued ~ 2.5 meals provided
  const totalMealsProvided = Math.round(totalDivertedKg * 2.5);

  // 1 kg food waste diverted ~ 2.5 kg CO2e GHG emissions saved
  const co2AvoidedKg = Math.round(totalDivertedKg * 2.5);

  const activeNGOsCount = store.users.filter(u => u.role === 'ngo').length + 38; // base active network
  const activeDonorsCount = store.users.filter(u => u.role === 'donor').length + 54;

  // Category breakdown calculation
  const categoryCounts = {};
  store.surplusResources.forEach(r => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + (r.approxWeightKg || 20);
  });

  const categoryBreakdown = [
    { name: 'Cooked Meals', value: categoryCounts['Cooked Meals'] || 1650, color: '#10B981', percentage: 38 },
    { name: 'Fresh Produce', value: categoryCounts['Fresh Produce'] || 1220, color: '#06B6D4', percentage: 28 },
    { name: 'Bakery & Dairy', value: categoryCounts['Bakery & Dairy'] || 840, color: '#F59E0B', percentage: 19 },
    { name: 'Dry Rations', value: categoryCounts['Dry Rations'] || 650, color: '#8B5CF6', percentage: 15 }
  ];

  // Monthly trends for chart
  const monthlyTrends = [
    { month: 'May', kgDiverted: 580, mealsServed: 1450, co2Saved: 1450 },
    { month: 'Jun', kgDiverted: 720, mealsServed: 1800, co2Saved: 1800 },
    { month: 'Jul', kgDiverted: 890, mealsServed: 2225, co2Saved: 2225 },
    { month: 'Aug', kgDiverted: 1100, mealsServed: 2750, co2Saved: 2750 },
    { month: 'Sep', kgDiverted: 1350, mealsServed: 3375, co2Saved: 3375 },
    { month: 'Oct', kgDiverted: Math.round(totalDivertedKg / 3), mealsServed: Math.round(totalMealsProvided / 3), co2Saved: Math.round(co2AvoidedKg / 3) }
  ];

  // Leaderboard
  const topDonors = [
    { name: 'FreshMart Hypermarket', donations: 46, kgDiverted: 2840, badge: 'Eco Champion' },
    { name: 'The Grand Bistro & Banquet', donations: 30, kgDiverted: 1445, badge: 'Zero Waste Star' },
    { name: 'Green Valley Hostel', donations: 18, kgDiverted: 920, badge: 'Community Hero' }
  ];

  const topRecipients = [
    { name: "Community Harvest Food Kitchen", beneficiaries: 150, mealsDistributed: 6200, rating: 4.9 },
    { name: "City Hope Children's Shelter", beneficiaries: 80, mealsDistributed: 3450, rating: 4.9 },
    { name: "Grace Elder Haven", beneficiaries: 50, mealsDistributed: 1820, rating: 4.7 }
  ];

  res.json({
    success: true,
    data: {
      totalDivertedKg,
      totalMealsProvided,
      co2AvoidedKg,
      activeNGOsCount,
      activeDonorsCount,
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
