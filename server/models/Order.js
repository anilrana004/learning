// ============================================
// server/models/Order.js
// ============================================
// WHY: Order/payment model for the payment integration module.
// FEATURES: Stripe integration, webhook-verified status, audit trail
// INDEXES: user, stripePaymentIntentId
// CONNECTS TO: paymentController.js, Stripe webhooks
// ============================================

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    items: [{
        name: { type: String, required: true },
        description: String,
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
    }],
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    currency: {
        type: String,
        default: 'usd',
        enum: ['usd', 'eur', 'gbp', 'inr'],
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
        default: 'pending',
        index: true,
    },
    paymentMethod: {
        type: String,
        enum: ['stripe', 'razorpay'],
        default: 'stripe',
    },
    stripePaymentIntentId: {
        type: String,
        index: true,
        sparse: true,  // Only index non-null values
    },
    stripeSessionId: String,
    paidAt: Date,
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
}, {
    timestamps: true,
});

// Virtual for formatted total
orderSchema.virtual('formattedTotal').get(function () {
    return `$${(this.totalAmount / 100).toFixed(2)}`;
});

module.exports = mongoose.model('Order', orderSchema);
