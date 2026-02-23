// ============================================
// server/middleware/logger.js
// ============================================
// WHY: Request logging for debugging and monitoring.
// Uses morgan for HTTP logs + custom middleware for detailed logging.
// ============================================

const morgan = require('morgan');
const config = require('../config/env');

// Custom morgan token for response time coloring
const morganFormat = config.NODE_ENV === 'production' ? 'combined' : 'dev';

const httpLogger = morgan(morganFormat);

// Custom request logger (more detailed than morgan)
const requestLogger = (req, res, next) => {
    if (config.NODE_ENV === 'development') {
        const start = Date.now();

        res.on('finish', () => {
            const duration = Date.now() - start;
            if (duration > 1000) {
                console.warn(`⚠️  SLOW REQUEST: ${req.method} ${req.originalUrl} took ${duration}ms`);
            }
        });
    }
    next();
};

module.exports = { httpLogger, requestLogger };
