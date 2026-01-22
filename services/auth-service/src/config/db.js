const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const mongoURI = process.env.AUTH_SERVICE_MONGODB_URI;
    
    if (!mongoURI) {
      throw new Error('AUTH_SERVICE_MONGODB_URI is not defined');
    }

    await mongoose.connect(mongoURI);
    isConnected = true;
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const getConnectionState = () => {
  return mongoose.connection.readyState === 1;
};

module.exports = { connectDB, getConnectionState };
