// ============================================
// server/server.js — Main Entry Point
// ============================================
// WHY: This is the Express application root.
// It wires together all middleware, routes, and error handling.
// STARTUP FLOW:
//   1. Load env config
//   2. Connect to MongoDB
//   3. Initialize Express with security middleware
//   4. Mount routes
//   5. Attach error handler
//   6. Start listening
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const config = require('./config/env');
const connectDB = require('./config/db');
const corsOptions = require('./config/cors');
const { httpLogger, requestLogger } = require('./middleware/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const articleRoutes = require('./routes/articleRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const codeRevealRoutes = require('./routes/codeRevealRoutes');

const app = express();

// ── Security Middleware ──
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors(corsOptions));

// ── Logging ──
app.use(httpLogger);
app.use(requestLogger);

// ── Body Parsing ──
// Note: webhook route needs raw body, so it's handled in paymentRoutes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Rate Limiting ──
app.use('/api/', apiLimiter);

// ── API Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/code-reveal', codeRevealRoutes);

// ── Health Check ──
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        environment: config.NODE_ENV,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// ── API Documentation endpoint ──
app.get('/api/docs', (req, res) => {
    res.json({
        name: 'NexusCore Learning Platform API',
        version: '1.0.0',
        endpoints: {
            auth: {
                'POST /api/auth/register': 'Register new user',
                'POST /api/auth/login': 'Login user',
                'POST /api/auth/refresh': 'Refresh access token',
                'POST /api/auth/logout': 'Logout (requires auth)',
                'GET /api/auth/me': 'Get current user (requires auth)',
            },
            users: {
                'GET /api/users': 'List all users (admin)',
                'GET /api/users/:id': 'Get user by ID (admin)',
                'PUT /api/users/:id': 'Update user (admin)',
                'DELETE /api/users/:id': 'Delete user (admin)',
            },
            articles: {
                'GET /api/articles': 'List articles (public, paginated)',
                'GET /api/articles/:slug': 'Get article by slug (public)',
                'POST /api/articles': 'Create article (auth)',
                'PUT /api/articles/:id': 'Update article (auth, owner/admin)',
                'DELETE /api/articles/:id': 'Delete article (auth, owner/admin)',
            },
            payments: {
                'POST /api/payments/create-session': 'Create Stripe checkout (auth)',
                'POST /api/payments/webhook': 'Stripe webhook handler',
                'GET /api/payments/orders': 'Get user orders (auth)',
            },
            codeReveal: {
                'GET /api/code-reveal': 'List all registered components',
                'GET /api/code-reveal/registry': 'Full code registry',
                'GET /api/code-reveal/:componentId': 'Get component code + metadata',
            },
        },
    });
});

// ── 404 Handler ──
app.use('{*path}', (req, res) => {
    res.status(404).json({
        status: 'error',
        message: `Route ${req.originalUrl} not found`,
    });
});

// ── Centralized Error Handler (MUST be last) ──
app.use(errorHandler);

// ── Start Server ──
const startServer = async () => {
    // Connect to MongoDB (non-blocking — server works without DB)
    await connectDB();

    const PORT = config.PORT;
    app.listen(PORT, () => {
        console.log('');
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║                                              ║');
        console.log('║   🚀  NexusCore API Server                   ║');
        console.log(`║   📡  Port: ${PORT}                             ║`);
        console.log(`║   🌍  Env:  ${config.NODE_ENV.padEnd(30)}║`);
        console.log(`║   🔗  URL:  http://localhost:${PORT}             ║`);
        console.log('║                                              ║');
        console.log('╚══════════════════════════════════════════════╝');
        console.log('');
    });
};

startServer();

module.exports = app;
