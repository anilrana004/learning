// ============================================
// server/utils/asyncHandler.js
// ============================================
// WHY: Eliminates repetitive try/catch in every controller.
// Wraps async functions and forwards errors to Express error middleware.
// COMMON MISTAKE: Forgetting try/catch causes unhandled promise rejections.
// ============================================

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
