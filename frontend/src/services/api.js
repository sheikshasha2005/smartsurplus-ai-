const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('smartsurplus_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const api = {
  // Auth
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },
  register: async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return res.json();
  },
  forgotPassword: async (email) => {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.json();
  },
  resetPassword: async (email, code, newPassword) => {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, newPassword })
    });
    return res.json();
  },
  getSignIns: async () => {
    const res = await fetch(`${API_BASE}/auth/signins`, { headers: getHeaders() });
    return res.json();
  },
  getAllUsers: async () => {
    const res = await fetch(`${API_BASE}/auth/users`, { headers: getHeaders() });
    return res.json();
  },
  getCurrentUser: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return res.json();
  },
  getDemoUsers: async () => {
    const res = await fetch(`${API_BASE}/auth/demo-users`, { headers: getHeaders() });
    return res.json();
  },
  switchUser: async (userId) => {
    const res = await fetch(`${API_BASE}/auth/switch/${userId}`, {
      method: 'POST',
      headers: getHeaders()
    });
    return res.json();
  },

  // Surplus
  getSurplusList: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/surplus?${query}`, { headers: getHeaders() });
    return res.json();
  },
  getSurplusById: async (id) => {
    const res = await fetch(`${API_BASE}/surplus/${id}`, { headers: getHeaders() });
    return res.json();
  },
  createSurplus: async (data) => {
    const res = await fetch(`${API_BASE}/surplus`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },
  getAIMatches: async (id) => {
    const res = await fetch(`${API_BASE}/surplus/${id}/matches`, { headers: getHeaders() });
    return res.json();
  },
  claimSurplus: async (id) => {
    const res = await fetch(`${API_BASE}/surplus/${id}/claim`, {
      method: 'POST',
      headers: getHeaders()
    });
    return res.json();
  },

  // Deliveries
  getDeliveries: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/deliveries?${query}`, { headers: getHeaders() });
    return res.json();
  },
  getDeliveryById: async (id) => {
    const res = await fetch(`${API_BASE}/deliveries/${id}`, { headers: getHeaders() });
    return res.json();
  },
  advanceDelivery: async (id) => {
    const res = await fetch(`${API_BASE}/deliveries/${id}/advance`, {
      method: 'POST',
      headers: getHeaders()
    });
    return res.json();
  },
  sendDeliveryOtp: async (id) => {
    const res = await fetch(`${API_BASE}/deliveries/${id}/send-otp`, {
      method: 'POST',
      headers: getHeaders()
    });
    return res.json();
  },
  verifyDeliveryOtp: async (id, otp) => {
    const res = await fetch(`${API_BASE}/deliveries/${id}/verify-otp`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ otp })
    });
    return res.json();
  },

  // Analytics & Notifications
  getImpact: async () => {
    const res = await fetch(`${API_BASE}/analytics/impact`, { headers: getHeaders() });
    return res.json();
  },
  getNotifications: async () => {
    const res = await fetch(`${API_BASE}/analytics/notifications`, { headers: getHeaders() });
    return res.json();
  },
  markNotificationRead: async (id) => {
    const res = await fetch(`${API_BASE}/analytics/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return res.json();
  }
};
