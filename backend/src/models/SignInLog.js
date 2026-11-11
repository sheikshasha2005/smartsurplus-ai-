const mongoose = require('mongoose');

const SignInLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  role: { type: String, enum: ['donor', 'ngo', 'volunteer', 'admin'], default: 'donor' },
  organizationType: { type: String },
  loginMethod: { type: String, default: 'email_password' }, // 'email_password', 'registration', 'demo_switch'
  ipAddress: { type: String, default: '127.0.0.1' },
  userAgent: { type: String, default: 'Chrome / Windows' },
  status: { type: String, enum: ['SUCCESS', 'FAILED'], default: 'SUCCESS' },
  failureReason: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.models.SignInLog || mongoose.model('SignInLog', SignInLogSchema);
