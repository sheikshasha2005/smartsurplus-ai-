const express = require('express');
const router = express.Router();
const { 
  login, 
  register, 
  forgotPassword, 
  resetPassword, 
  getSignIns, 
  getAllUsers, 
  getCurrentUser, 
  getDemoUsers, 
  switchUser 
} = require('../controllers/authController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Public Auth routes
router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/demo-users', getDemoUsers);
router.post('/switch/:userId', switchUser);

// Authenticated user route
router.get('/me', authenticateToken, getCurrentUser);

// Admin-Only Audit routes
router.get('/signins', authenticateToken, requireAdmin, getSignIns);
router.get('/users', authenticateToken, requireAdmin, getAllUsers);

module.exports = router;
