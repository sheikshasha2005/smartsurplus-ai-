const mongoose = require('mongoose');

let isConnected = false;
let useMemoryStore = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartsurplus';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000 // Fast failover to memory store if no local mongod
    });
    isConnected = true;
    console.log(`[MongoDB] Successfully connected to: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB server: ${error.message}`);
    console.log('[Database Resilience] Activating in-memory reactive data store for smooth local execution.');
    useMemoryStore = true;
  }
};

const getDbStatus = () => ({
  connected: isConnected,
  mode: isConnected ? 'MongoDB Live' : 'In-Memory Smart Data Store',
  uri: isConnected ? process.env.MONGODB_URI : 'in-memory'
});

module.exports = { connectDB, getDbStatus, isConnected: () => isConnected, useMemoryStore: () => useMemoryStore };
