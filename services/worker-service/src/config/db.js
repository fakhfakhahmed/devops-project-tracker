const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const mongoURI = process.env.WORKER_SERVICE_MONGODB_URI;

        if (!mongoURI) {
            throw new Error('WORKER_SERVICE_MONGODB_URI is not defined');
        }

        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        process.exit(1);
    }
};

module.exports = { connectDB };
