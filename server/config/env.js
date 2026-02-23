// ============================================
// server/config/env.js
// ============================================
// WHY: Centralizes all environment variable access.
// Validates required vars exist at startup instead of failing silently later.
// COMMON MISTAKE: Accessing process.env directly everywhere leads to typos and missing vars.
// BEST PRACTICE: Single source of truth for config. Fail fast on missing required vars.
// ============================================

const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const requiredVars = ['JWT_SECRET', 'JWT_REFRESH_SECRET'];

for (const varName of requiredVars) {
    if (!process.env[varName]) {
        console.error(`❌ FATAL: Missing required environment variable: ${varName}`);
        console.error(`   → Copy .env.example to .env and fill in your values`);
        process.exit(1);
    }
}

module.exports = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT, 10) || 5000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/nexuscore',
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_EXPIRE: process.env.JWT_EXPIRE || '15m',
    JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '7d',
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
    RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
    RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
};
