const express = require('express');
const router = express.Router();
const {
  getAllDeliveries,
  getDeliveryById,
  advanceDeliveryStatus,
  sendDeliveryOtp,
  verifyDeliveryOtp,
  updateDriverLocation
} = require('../controllers/deliveryController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', getAllDeliveries);
router.get('/:id', getDeliveryById);
router.post('/:id/advance', authenticateToken, advanceDeliveryStatus);
router.post('/:id/send-otp', authenticateToken, sendDeliveryOtp);
router.post('/:id/verify-otp', authenticateToken, verifyDeliveryOtp);
router.post('/:id/location', authenticateToken, updateDriverLocation);

module.exports = router;
