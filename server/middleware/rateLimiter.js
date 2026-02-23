// ============================================
// server/middleware/rateLimiter.js
// ============================================
// WHY: Prevents brute-force attacks and API abuse.
// IMPORTS: express-rate-limit
// COMMON MISTAKE: Not rate-limiting auth endpoints separately (stricter limits).
// ============================================

const rateLimit = require('express-rate-limit');
const config = require('../config/env');

// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,  // 15 minutes
    max: config.RATE_LIMIT_MAX,             // 100 requests per window
    message: {
        status: 'error',
        message: 'Too many requests. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Stricter limiter for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,                   // Only 10 login attempts per 15 min
    message: {
        status: 'error',
        message: 'Too many login attempts. Please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { apiLimiter, authLimiter };
