// ============================================
// server/middleware/errorHandler.js
// ============================================
// WHY: Centralized error handling for the entire API.
// Without this, each route needs its own error formatting.
// DATA FLOW: Any route error → next(error) → THIS middleware → formatted JSON response
// COMMON MISTAKE: Leaking stack traces and internal details in production.
// ============================================

const config = require('../config/env');

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let details = err.details || null;

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue)[0];
        message = `Duplicate value for '${field}'. This ${field} already exists.`;
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation failed';
        details = Object.values(err.errors).map(e => ({
            field: e.path,
            message: e.message,
        }));
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token. Please log in again.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired. Please log in again.';
    }

    // Log error in development
    if (config.NODE_ENV === 'development') {
        console.error('━━━━━━━━━━ ERROR ━━━━━━━━━━');
        console.error(`Status: ${statusCode}`);
        console.error(`Message: ${message}`);
        console.error(`Stack: ${err.stack}`);
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }

    res.status(statusCode).json({
        status: 'error',
        message,
        ...(details && { details }),
        ...(config.NODE_ENV === 'development' && {
            stack: err.stack,
            // Include which file threw for the learning platform
            _debug: {
                errorType: err.name || err.constructor.name,
                file: err.stack?.split('\n')[1]?.trim(),
            }
        }),
    });
};

module.exports = errorHandler;
