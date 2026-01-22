require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');

// Job interval configuration
const JOB_INTERVAL_MS = parseInt(process.env.WORKER_SERVICE_JOB_INTERVAL_MS) || 30000;

let jobInterval = null;
let isShuttingDown = false;

// Simulate a background job
const performJob = async () => {
    if (isShuttingDown) return;

    try {
        const timestamp = new Date().toISOString();

        // Count total projects in the database
        const Project = mongoose.model('Project', new mongoose.Schema({}, { strict: false }));
        const projectCount = await Project.countDocuments();

        console.log(`[${timestamp}] 📊 Background Job: Found ${projectCount} projects in database`);
    } catch (error) {
        console.error('Job execution error:', error.message);
    }
};

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    isShuttingDown = true;

    // Stop scheduling new jobs
    if (jobInterval) {
        clearInterval(jobInterval);
        console.log('Job scheduler stopped');
    }

    // Wait a bit for current job to complete
    setTimeout(async () => {
        try {
            await mongoose.connection.close();
            console.log('Database connection closed');
        } catch (error) {
            console.error('Error closing database:', error.message);
        }

        console.log('Worker service shutdown complete');
        process.exit(0);
    }, 2000);

    // Force shutdown after 10 seconds
    setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
    }, 10000);
};

// Register signal handlers
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start worker
const startWorker = async () => {
    try {
        console.log('🔧 Worker Service Starting...');
        console.log(`⏱️  Job Interval: ${JOB_INTERVAL_MS}ms (${JOB_INTERVAL_MS / 1000}s)`);

        // Connect to database
        await connectDB();

        // Run initial job
        await performJob();

        // Schedule recurring job
        jobInterval = setInterval(performJob, JOB_INTERVAL_MS);

        console.log('✅ Worker Service is running');
        console.log('Press Ctrl+C to stop');
    } catch (error) {
        console.error('Failed to start worker:', error);
        process.exit(1);
    }
};

startWorker();
