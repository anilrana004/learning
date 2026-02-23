// ============================================
// server/routes/paymentRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { createCheckoutSession, handleWebhook, getMyOrders } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Webhook (must use raw body, not JSON parsed!)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Protected
router.post('/create-session', protect, createCheckoutSession);
router.get('/orders', protect, getMyOrders);

module.exports = router;
