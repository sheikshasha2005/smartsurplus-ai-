require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, getDbStatus } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const surplusRoutes = require('./routes/surplusRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Database initialization
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/surplus', surplusRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health & Status check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'SmartSurplus AI Backend',
    database: getDbStatus(),
    aiServiceUrl: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
    timestamp: new Date().toISOString()
  });
});

// Root welcome
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to SmartSurplus AI REST API',
    endpoints: {
      auth: '/api/auth',
      surplus: '/api/surplus',
      deliveries: '/api/deliveries',
      analytics: '/api/analytics',
      health: '/api/health'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  SmartSurplus AI Backend running on port ${PORT}`);
  console.log(`  API Health: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
