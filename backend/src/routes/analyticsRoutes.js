const express = require('express');
const router = express.Router();
const {
  getImpactOverview,
  getNotifications,
  markNotificationRead
} = require('../controllers/analyticsController');

router.get('/impact', getImpactOverview);
router.get('/notifications', getNotifications);
router.patch('/notifications/:id/read', markNotificationRead);

module.exports = router;
