// ============================================
// server/routes/articleRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { getArticles, getArticle, createArticle, updateArticle, deleteArticle } = require('../controllers/articleController');
const { protect } = require('../middleware/auth');
const { validate, articleRules } = require('../middleware/validator');

// Public
router.get('/', getArticles);
router.get('/:slug', getArticle);

// Protected
router.post('/', protect, articleRules, validate, createArticle);
router.put('/:id', protect, articleRules, validate, updateArticle);
router.delete('/:id', protect, deleteArticle);

module.exports = router;
