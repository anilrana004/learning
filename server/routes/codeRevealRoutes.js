// ============================================
// server/routes/codeRevealRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { getComponentCode, getAllComponents, getRegistry } = require('../controllers/codeRevealController');

// All public — the learning engine should be accessible to everyone
router.get('/', getAllComponents);
router.get('/registry', getRegistry);
router.get('/:componentId', getComponentCode);

module.exports = router;
