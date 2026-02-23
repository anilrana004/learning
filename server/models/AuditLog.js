// ============================================
// server/models/AuditLog.js
// ============================================
// WHY: Audit trail for security-sensitive operations.
// Records who did what, when, from where.
// CONNECTS TO: Used via middleware or manually in controllers.
// ============================================

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
        enum: ['LOGIN', 'LOGOUT', 'REGISTER', 'PASSWORD_CHANGE', 'ROLE_CHANGE',
            'CREATE', 'UPDATE', 'DELETE', 'PAYMENT', 'API_ACCESS'],
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    resource: {
        type: String,        // e.g., 'Article', 'User', 'Order'
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    details: {
        type: String,
    },
    ipAddress: String,
    userAgent: String,
}, {
    timestamps: true,
    // Auto-delete logs older than 90 days
    expireAfterSeconds: 90 * 24 * 60 * 60,
});

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
