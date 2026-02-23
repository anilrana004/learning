// ============================================
// server/config/cors.js
// ============================================
// WHY: CORS must be configured explicitly in production.
// Without it, the browser blocks cross-origin requests from the Next.js client.
// COMMON MISTAKE: Using cors() with no options allows ALL origins in production.
// ============================================

const config = require('./env');

const allowedOrigins = [
    config.CLIENT_URL,
    'http://localhost:3000',
    'http://localhost:3001',
];

const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, curl, health checks)
        if (!origin) return callback(null, true);

        // Allow any Vercel preview/production deployment
        if (origin.endsWith('.vercel.app')) return callback(null, true);

        // Allow explicitly listed origins
        if (allowedOrigins.includes(origin)) return callback(null, true);

        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,       // Allow cookies/auth headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count'],  // For pagination
    maxAge: 86400, // Cache preflight for 24h
};

module.exports = corsOptions;
