require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getConnectionState } = require('./config/db');
const authMiddleware = require('./middleware/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const Project = require('./models/Project');
const Task = require('./models/Task');

const app = express();
const PORT = process.env.API_SERVICE_PORT || 3002;

// Metrics
let requestCount = 0;
let errorCount = 0;
const startTime = Date.now();

// Middleware
app.use(cors());
app.use(express.json());

// Request counter
app.use((req, res, next) => {
    requestCount++;
    next();
});

// Error counter
app.use((req, res, next) => {
    const originalSend = res.send;
    res.send = function (data) {
        if (res.statusCode >= 400) {
            errorCount++;
        }
        originalSend.call(this, data);
    };
    next();
});

// Health check endpoint (liveness probe)
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', service: 'api-service' });
});

// Readiness check endpoint (readiness probe)
app.get('/ready', (req, res) => {
    const dbConnected = getConnectionState();

    if (dbConnected) {
        res.status(200).json({
            status: 'READY',
            service: 'api-service',
            database: 'connected'
        });
    } else {
        res.status(503).json({
            status: 'NOT_READY',
            service: 'api-service',
            database: 'disconnected'
        });
    }
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
    try {
        const uptime = Math.floor((Date.now() - startTime) / 1000);

        // Get counts from database
        const projectCount = await Project.countDocuments();
        const taskCount = await Task.countDocuments();

        res.json({
            service: 'api-service',
            uptime_seconds: uptime,
            requests_total: requestCount,
            errors_total: errorCount,
            projects_total: projectCount,
            tasks_total: taskCount,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        // If DB query fails, return metrics without counts
        const uptime = Math.floor((Date.now() - startTime) / 1000);
        res.json({
            service: 'api-service',
            uptime_seconds: uptime,
            requests_total: requestCount,
            errors_total: errorCount,
            timestamp: new Date().toISOString()
        });
    }
});

// Protected API Routes
app.use('/api/projects', authMiddleware, projectRoutes);
app.use('/api/tasks', authMiddleware, taskRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Server instance
let server;

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);

    if (server) {
        server.close(() => {
            console.log('HTTP server closed');
            process.exit(0);
        });

        // Force shutdown after 10 seconds
        setTimeout(() => {
            console.error('Forced shutdown after timeout');
            process.exit(1);
        }, 10000);
    } else {
        process.exit(0);
    }
};

// Register signal handlers
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const startServer = async () => {
    try {
        // Connect to database
        await connectDB();

        // Start HTTP server (bind to 0.0.0.0 for Kubernetes)
        server = app.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 API Service running on port ${PORT}`);
            console.log(`📊 Health: http://0.0.0.0:${PORT}/health`);
            console.log(`✅ Ready: http://0.0.0.0:${PORT}/ready`);
            console.log(`📈 Metrics: http://0.0.0.0:${PORT}/metrics`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
