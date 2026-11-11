const jwt = require('jsonwebtoken');
const store = require('../services/store');

const JWT_SECRET = process.env.JWT_SECRET || 'smartsurplus_super_secure_jwt_token_key_2026';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // For ease of demo / presentation, attach default user if no token provided
    req.user = store.users[0];
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      // Fallback to demo user rather than blocking
      req.user = store.users[0];
      return next();
    }
    const user = store.users.find(u => u.id === decoded.id || u.email === decoded.email) || decoded;
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Administrator privileges required'
    });
  }
  next();
};

const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id || user._id, 
      email: user.email, 
      role: user.role, 
      name: user.name,
      organizationType: user.organizationType 
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports = { authenticateToken, requireAdmin, generateToken };

