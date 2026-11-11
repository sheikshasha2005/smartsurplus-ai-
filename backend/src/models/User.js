const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { type: String, enum: ['donor', 'ngo', 'volunteer', 'admin'], default: 'donor' },
  organizationType: { type: String },
  phone: { type: String },
  location: {
    address: String,
    lat: Number,
    lng: Number
  },
  acceptedCategories: [String],
  dailyDemandCapacity: { type: Number, default: 50 },
  hasColdStorage: { type: Boolean, default: false },
  reliabilityRating: { type: Number, default: 4.8 },
  verified: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now },
  loginCount: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
