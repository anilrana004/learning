// ============================================
// server/config/cors.js
// ============================================
// WHY: CORS must be configured explicitly in production.
// Without it, the browser blocks cross-origin requests from the Next.js client.
// COMMON MISTAKE: Using cors() with no options allows ALL origins in production.
// ============================================

const config = require('./env');

const corsOptions = {
    origin: config.NODE_ENV === 'production'
        ? config.CLIENT_URL
        : [config.CLIENT_URL, 'http://localhost:3000', 'http://localhost:3001'],
    credentials: true,       // Allow cookies/auth headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count'],  // For pagination
    maxAge: 86400, // Cache preflight for 24h
};

module.exports = corsOptions;
