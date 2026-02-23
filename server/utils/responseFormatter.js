// ============================================
// server/utils/responseFormatter.js
// ============================================
// WHY: Consistent API response shape across ALL endpoints.
// Every response follows: { status, message, data, meta }
// COMMON MISTAKE: Inconsistent response formats make frontend parsing fragile.
// ============================================

const sendSuccess = (res, statusCode, message, data = null, meta = null) => {
    const response = {
        status: 'success',
        message,
    };
    if (data !== null) response.data = data;
    if (meta !== null) response.meta = meta;
    return res.status(statusCode).json(response);
};

const sendError = (res, statusCode, message, details = null) => {
    const response = {
        status: 'fail',
        message,
    };
    if (details) response.details = details;
    return res.status(statusCode).json(response);
};

const sendPaginated = (res, data, page, limit, total) => {
    return res.status(200).json({
        status: 'success',
        data,
        meta: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit),
        },
    });
};

module.exports = { sendSuccess, sendError, sendPaginated };
