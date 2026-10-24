const express = require('express');
const router = express.Router();
const { login, register, getCurrentUser, getDemoUsers, switchUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', register);
router.get('/me', authenticateToken, getCurrentUser);
router.get('/demo-users', getDemoUsers);
router.post('/switch/:userId', switchUser);

module.exports = router;
