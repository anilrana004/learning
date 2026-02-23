// ============================================
// server/utils/tokenUtils.js
// ============================================
// WHY: Centralizes JWT creation and verification.
// IMPORTS: jsonwebtoken
// ENV VARS: JWT_SECRET, JWT_REFRESH_SECRET, JWT_EXPIRE, JWT_REFRESH_EXPIRE
// COMMON MISTAKE: Using the same secret for access and refresh tokens.
// BEST PRACTICE: Short-lived access tokens (15min) + long-lived refresh tokens (7d).
// ============================================

const jwt = require('jsonwebtoken');
const config = require('../config/env');

const generateAccessToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRE }
    );
};

const generateRefreshToken = (userId) => {
    return jwt.sign(
        { id: userId },
        config.JWT_REFRESH_SECRET,
        { expiresIn: config.JWT_REFRESH_EXPIRE }
    );
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, config.JWT_SECRET);
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, config.JWT_REFRESH_SECRET);
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
};
