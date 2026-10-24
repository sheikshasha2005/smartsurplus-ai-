const express = require('express');
const router = express.Router();
const {
  getAllSurplus,
  getSurplusById,
  createSurplus,
  getAIMatchesForResource,
  claimSurplus,
  updateStatus
} = require('../controllers/surplusController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', getAllSurplus);
router.get('/:id', getSurplusById);
router.post('/', authenticateToken, createSurplus);
router.get('/:id/matches', getAIMatchesForResource);
router.post('/:id/claim', authenticateToken, claimSurplus);
router.patch('/:id/status', authenticateToken, updateStatus);

module.exports = router;
