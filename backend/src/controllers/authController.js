const store = require('../services/store');
const { generateToken } = require('../middleware/auth');

const login = (req, res) => {
  const { email, password } = req.body;
  const user = store.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  
  if (!user) {
    // If not found, create a demo user with requested email
    const newUser = {
      id: `usr_${Date.now()}`,
      name: email ? email.split('@')[0] : 'Community User',
      email: email || 'user@example.com',
      role: 'donor',
      organizationType: 'Household',
      verified: true
    };
    store.users.push(newUser);
    const token = generateToken(newUser);
    return res.json({ success: true, user: newUser, token });
  }

  const token = generateToken(user);
  res.json({
    success: true,
    user,
    token
  });
};

const register = (req, res) => {
  const { name, email, role, organizationType, phone, address, acceptedCategories, dailyDemandCapacity } = req.body;
  const existing = store.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (existing) {
    const token = generateToken(existing);
    return res.json({ success: true, user: existing, token });
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    name: name || 'SmartSurplus Member',
    email: email || `user_${Date.now()}@smartsurplus.ai`,
    role: role || 'donor',
    organizationType: organizationType || 'Donor Organization',
    phone: phone || '+91 99999 88888',
    location: {
      address: address || 'Bengaluru Central',
      lat: 12.9716 + (Math.random() - 0.5) * 0.08,
      lng: 77.5946 + (Math.random() - 0.5) * 0.08
    },
    acceptedCategories: acceptedCategories || ['Cooked Meals', 'Fresh Produce', 'Bakery & Dairy'],
    dailyDemandCapacity: Number(dailyDemandCapacity) || 60,
    hasColdStorage: true,
    reliabilityRating: 4.8,
    verified: true
  };

  store.users.push(newUser);
  const token = generateToken(newUser);
  res.status(201).json({ success: true, user: newUser, token });
};

const getCurrentUser = (req, res) => {
  res.json({ success: true, user: req.user || store.users[0] });
};

const getDemoUsers = (req, res) => {
  const list = store.users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    organizationType: u.organizationType
  }));
  res.json({ success: true, users: list });
};

const switchUser = (req, res) => {
  const { userId } = req.params;
  const user = store.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const token = generateToken(user);
  res.json({ success: true, user, token });
};

module.exports = { login, register, getCurrentUser, getDemoUsers, switchUser };
