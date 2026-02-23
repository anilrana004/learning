// ============================================
// server/middleware/auth.js
// ============================================
// WHY: Protects routes by verifying JWT access tokens.
// DATA FLOW: Request → Extract Bearer token → Verify → Attach user to req → Next
// COMMON MISTAKE: Not checking token expiry or not handling missing authorization header.
// ENV VARS: JWT_SECRET (via tokenUtils)
// ============================================

const { verifyAccessToken } = require('../utils/tokenUtils');
const AppError = require('../utils/AppError');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
    let token;

    // 1) Extract token from Authorization header
    if (req.headers.authorization?.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
        // Also check cookies as fallback
        token = req.cookies.accessToken;
    }

    if (!token) {
        throw new AppError('Not authorized. No token provided.', 401);
    }

    // 2) Verify token
    const decoded = verifyAccessToken(token);

    // 3) Check if user still exists (they may have been deleted)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
        throw new AppError('User belonging to this token no longer exists.', 401);
    }

    // 4) Attach user to request
    req.user = user;
    next();
});

module.exports = { protect };
