const store = require('../services/store');
const { matchWithAI } = require('../services/aiService');

const getAllSurplus = (req, res) => {
  const { category, status, donorId } = req.query;
  let items = [...store.surplusResources];

  if (category && category !== 'All') {
    items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
  }
  if (status && status !== 'All') {
    items = items.filter(i => i.status.toUpperCase() === status.toUpperCase());
  }
  if (donorId) {
    items = items.filter(i => i.donorId === donorId);
  }

  // Sort by latest first
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, count: items.length, data: items });
};

const getSurplusById = (req, res) => {
  const item = store.surplusResources.find(i => i.id === req.params.id || i._id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Surplus resource not found' });
  }
  res.json({ success: true, data: item });
};

const createSurplus = async (req, res) => {
  const user = req.user;
  const {
    title,
    category,
    quantity,
    unit,
    approxWeightKg,
    pickupWindow,
    expiryHours,
    isPerishable,
    storageNeeded,
    specialInstructions,
    donorLocation
  } = req.body;

  const newItem = {
    id: `res_${Date.now()}`,
    _id: `res_${Date.now()}`,
    title: title || 'Surplus Food Donation',
    category: category || 'Cooked Meals',
    quantity: Number(quantity) || 50,
    unit: unit || 'portions',
    approxWeightKg: Number(approxWeightKg) || (Number(quantity) * 0.5),
    donorId: user.id || user._id,
    donorName: user.name || 'Anonymous Donor',
    donorEmail: user.email || '',
    donorPhone: user.phone || '+91 98765 00000',
    donorLocation: donorLocation || user.location || {
      address: 'Central Bangalore',
      lat: 12.9716,
      lng: 77.5946
    },
    pickupWindow: pickupWindow || {
      start: new Date().toISOString(),
      end: new Date(Date.now() + (Number(expiryHours) || 4) * 3600000).toISOString()
    },
    expiryHours: Number(expiryHours) || 4.0,
    isPerishable: isPerishable !== false,
    storageNeeded: storageNeeded || 'Room Temp',
    specialInstructions: specialInstructions || 'Fresh surplus ready for immediate pickup.',
    status: 'AVAILABLE',
    matchedNgoId: null,
    matchedNgoName: null,
    aiMatchScore: 95.0,
    createdAt: new Date().toISOString()
  };

  // Run AI matching in background / inline to pre-calculate best match
  try {
    const aiResult = await matchWithAI(newItem);
    if (aiResult && aiResult.top_match) {
      newItem.aiMatchScore = aiResult.top_match.match_score;
      newItem.recommendedNgoId = aiResult.top_match.ngo_id;
      newItem.recommendedNgoName = aiResult.top_match.ngo_name;
    }
  } catch (e) {
    console.error('Error pre-matching:', e.message);
  }

  store.surplusResources.unshift(newItem);

  // Add notification to top matched NGO
  if (newItem.recommendedNgoId) {
    store.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: newItem.recommendedNgoId,
      title: 'New AI Surplus Match Available!',
      message: `${newItem.quantity} ${newItem.unit} of "${newItem.title}" posted by ${newItem.donorName}. AI Match Score: ${newItem.aiMatchScore}%`,
      type: 'MATCH_ALERT',
      read: false,
      timestamp: new Date().toISOString()
    });
  }

  res.status(201).json({ success: true, data: newItem });
};

const getAIMatchesForResource = async (req, res) => {
  const item = store.surplusResources.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Surplus resource not found' });
  }

  const result = await matchWithAI(item);
  res.json({
    success: true,
    resource: item,
    ...result
  });
};

const claimSurplus = (req, res) => {
  const user = req.user;
  const item = store.surplusResources.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Resource not found' });
  }

  item.status = 'CLAIMED';
  item.matchedNgoId = user.id || user._id;
  item.matchedNgoName = user.name;

  // Automatically create a delivery assignment in SCHEDULED state
  const newDelivery = {
    id: `del_${Date.now()}`,
    _id: `del_${Date.now()}`,
    resourceId: item.id,
    resourceTitle: item.title,
    quantity: `${item.quantity} ${item.unit}`,
    category: item.category,
    donor: {
      id: item.donorId,
      name: item.donorName,
      email: item.donorEmail || '',
      address: item.donorLocation?.address || 'MG Road, Bengaluru',
      lat: item.donorLocation?.lat || 12.9716,
      lng: item.donorLocation?.lng || 77.5946,
      phone: item.donorPhone
    },
    recipient: {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.location?.address || 'Shelter Facility',
      lat: user.location?.lat || 12.9850,
      lng: user.location?.lng || 77.6050,
      phone: user.phone || '+91 91234 56789'
    },
    transporter: {
      id: 'usr_driver_1',
      name: 'Rahul Verma (Eco-Van Transit)',
      phone: '+91 98111 22334',
      vehiclePlate: 'KA-01-MJ-4021'
    },
    currentStatus: 'SCHEDULED',
    statusTimeline: [
      { status: 'SCHEDULED', timestamp: new Date().toISOString(), note: `Claimed and confirmed by ${user.name}` }
    ],
    driverCoordinates: {
      lat: item.donorLocation?.lat || 12.9716,
      lng: item.donorLocation?.lng || 77.5946
    },
    estimatedArrivalMinutes: 25,
    verificationOtp: String(Math.floor(1000 + Math.random() * 9000))
  };

  store.deliveries.unshift(newDelivery);

  // Notify donor
  store.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: item.donorId,
    title: 'Surplus Claimed & Pickup Scheduled',
    message: `${user.name} has claimed your "${item.title}". Volunteer driver assigned for pickup.`,
    type: 'CLAIM_ALERT',
    read: false,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Surplus successfully claimed and pickup scheduled',
    resource: item,
    delivery: newDelivery
  });
};

const updateStatus = (req, res) => {
  const item = store.surplusResources.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Resource not found' });
  }
  if (req.body.status) {
    item.status = req.body.status.toUpperCase();
  }
  res.json({ success: true, data: item });
};

module.exports = {
  getAllSurplus,
  getSurplusById,
  createSurplus,
  getAIMatchesForResource,
  claimSurplus,
  updateStatus
};
