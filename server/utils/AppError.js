// ============================================
// server/utils/AppError.js
// ============================================
// WHY: Custom error class for operational errors.
// Without this, every controller needs its own error formatting.
// DATA FLOW: Controller throws AppError → errorHandler middleware catches → formats response
// COMMON MISTAKE: Throwing generic Error() with no status code.
// ============================================

class AppError extends Error {
    constructor(message, statusCode, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;  // Distinguishes from programming errors
        this.details = details;     // Additional context (e.g., validation errors)

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
