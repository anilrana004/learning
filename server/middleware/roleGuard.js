// ============================================
// server/middleware/roleGuard.js
// ============================================
// WHY: Role-based access control (RBAC).
// After auth middleware sets req.user, this checks if the user's role is allowed.
// DATA FLOW: protect() → roleGuard('admin') → controller
// COMMON MISTAKE: Checking role in every controller instead of a reusable middleware.
// ============================================

const AppError = require('../utils/AppError');

const roleGuard = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Authentication required before role check.', 401));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(new AppError(
                `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`,
                403
            ));
        }

        next();
    };
};

module.exports = roleGuard;
