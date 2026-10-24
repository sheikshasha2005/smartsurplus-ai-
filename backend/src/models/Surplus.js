const mongoose = require('mongoose');

const SurplusSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: {
    type: String,
    enum: ['Cooked Meals', 'Fresh Produce', 'Bakery & Dairy', 'Packaged Goods', 'Dry Rations', 'Non-Food Essentials'],
    default: 'Cooked Meals'
  },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'portions' },
  approxWeightKg: { type: Number, default: 20 },
  donorId: { type: String, required: true },
  donorName: { type: String, required: true },
  donorPhone: { type: String },
  donorLocation: {
    address: String,
    lat: Number,
    lng: Number
  },
  pickupWindow: {
    start: Date,
    end: Date
  },
  expiryHours: { type: Number, default: 4 },
  isPerishable: { type: Boolean, default: true },
  storageNeeded: { type: String, default: 'Room Temp' },
  specialInstructions: String,
  status: {
    type: String,
    enum: ['AVAILABLE', 'MATCHED', 'CLAIMED', 'IN_TRANSIT', 'DELIVERED'],
    default: 'AVAILABLE'
  },
  matchedNgoId: String,
  matchedNgoName: String,
  aiMatchScore: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Surplus || mongoose.model('Surplus', SurplusSchema);
