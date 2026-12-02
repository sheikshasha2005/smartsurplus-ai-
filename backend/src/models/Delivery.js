const mongoose = require('mongoose');

const DeliverySchema = new mongoose.Schema({
  resourceId: { type: String, required: true },
  resourceTitle: String,
  quantity: String,
  category: String,
  donor: {
    id: String,
    name: String,
    email: String,
    address: String,
    lat: Number,
    lng: Number,
    phone: String
  },
  recipient: {
    id: String,
    name: String,
    email: String,
    address: String,
    lat: Number,
    lng: Number,
    phone: String
  },
  transporter: {
    id: String,
    name: String,
    phone: String,
    vehiclePlate: String
  },
  currentStatus: {
    type: String,
    enum: ['SCHEDULED', 'EN_ROUTE_PICKUP', 'COLLECTED', 'IN_TRANSIT', 'DELIVERED'],
    default: 'SCHEDULED'
  },
  statusTimeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  driverCoordinates: {
    lat: Number,
    lng: Number
  },
  estimatedArrivalMinutes: Number,
  verificationOtp: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Delivery || mongoose.model('Delivery', DeliverySchema);
