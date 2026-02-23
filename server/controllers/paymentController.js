// ============================================
// server/controllers/paymentController.js
// ============================================
// WHY: Handles Stripe payment integration.
// DATA FLOW:
//   1. Frontend → POST /api/payments/create-session → Create Stripe Checkout Session
//   2. User completes payment on Stripe
//   3. Stripe → POST /api/payments/webhook → Verify signature → Update order status
// IMPORTS: stripe, Order model
// ENV VARS: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, CLIENT_URL
// COMMON MISTAKE: Not verifying webhook signatures allows forged payment confirmations.
// ============================================

const config = require('../config/env');
const Order = require('../models/Order');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/responseFormatter');

// Initialize Stripe (only if key exists)
let stripe = null;
if (config.STRIPE_SECRET_KEY && config.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_key') {
    stripe = require('stripe')(config.STRIPE_SECRET_KEY);
}

// @desc    Create Stripe checkout session
// @route   POST /api/payments/create-session
// @access  Private
const createCheckoutSession = asyncHandler(async (req, res) => {
    if (!stripe) {
        throw new AppError('Payment system not configured. Set STRIPE_SECRET_KEY in .env', 503);
    }

    const { items } = req.body;

    if (!items || !items.length) {
        throw new AppError('No items provided for checkout', 400);
    }

    // Calculate total
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order in DB first (pending status)
    const order = await Order.create({
        user: req.user._id,
        items,
        totalAmount,
        status: 'pending',
    });

    // Create Stripe session
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: items.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.name,
                    description: item.description || '',
                },
                unit_amount: item.price, // in cents
            },
            quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${config.CLIENT_URL}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${config.CLIENT_URL}/payments/cancel`,
        metadata: {
            orderId: order._id.toString(),
            userId: req.user._id.toString(),
        },
    });

    // Store session ID
    order.stripeSessionId = session.id;
    await order.save();

    sendSuccess(res, 200, 'Checkout session created', {
        sessionId: session.id,
        url: session.url,
        orderId: order._id,
    });
});

// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public (verified by Stripe signature)
const handleWebhook = asyncHandler(async (req, res) => {
    if (!stripe) {
        throw new AppError('Payment system not configured', 503);
    }

    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,  // Raw body (not parsed JSON)
            sig,
            config.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error(`⚠️ Webhook signature verification failed: ${err.message}`);
        throw new AppError('Webhook signature verification failed', 400);
    }

    // Handle the event
    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object;
            const order = await Order.findById(session.metadata.orderId);

            if (order) {
                order.status = 'completed';
                order.stripePaymentIntentId = session.payment_intent;
                order.paidAt = new Date();
                await order.save();

                await AuditLog.create({
                    action: 'PAYMENT',
                    user: session.metadata.userId,
                    resource: 'Order',
                    resourceId: order._id,
                    details: `Payment completed: ${order.formattedTotal}`,
                });
            }
            break;
        }

        case 'payment_intent.payment_failed': {
            const intent = event.data.object;
            // Find and update the order
            const failedOrder = await Order.findOne({ stripePaymentIntentId: intent.id });
            if (failedOrder) {
                failedOrder.status = 'failed';
                await failedOrder.save();
            }
            break;
        }

        default:
            console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
});

// @desc    Get user's orders
// @route   GET /api/payments/orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    sendSuccess(res, 200, 'Orders retrieved', { orders });
});

module.exports = { createCheckoutSession, handleWebhook, getMyOrders };
