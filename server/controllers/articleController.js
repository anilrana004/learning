// ============================================
// server/controllers/articleController.js
// ============================================
// WHY: CRUD for learning articles/blog posts.
// Maps to learning modules and connects to code-reveal system.
// DATA FLOW: POST /api/articles → auth → validate → create → save to MongoDB
// ============================================

const Article = require('../models/Article');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated } = require('../utils/responseFormatter');

// @desc    Get all articles (with filters)
// @route   GET /api/articles
// @access  Public
const getArticles = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { isPublished: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.tag) filter.tags = { $in: [req.query.tag] };
    if (req.query.search) {
        filter.$text = { $search: req.query.search };
    }

    const sortBy = req.query.sort || '-createdAt';

    const [articles, total] = await Promise.all([
        Article.find(filter)
            .populate('author', 'name avatar')
            .skip(skip)
            .limit(limit)
            .sort(sortBy)
            .lean(),
        Article.countDocuments(filter),
    ]);

    sendPaginated(res, articles, page, limit, total);
});

// @desc    Get single article by slug
// @route   GET /api/articles/:slug
// @access  Public
const getArticle = asyncHandler(async (req, res) => {
    const article = await Article.findOneAndUpdate(
        { slug: req.params.slug },
        { $inc: { views: 1 } },  // Increment view count
        { new: true }
    ).populate('author', 'name avatar');

    if (!article) throw new AppError('Article not found', 404);
    sendSuccess(res, 200, 'Article found', { article });
});

// @desc    Create article
// @route   POST /api/articles
// @access  Private
const createArticle = asyncHandler(async (req, res) => {
    const article = await Article.create({
        ...req.body,
        author: req.user._id,
    });
    sendSuccess(res, 201, 'Article created', { article });
});

// @desc    Update article
// @route   PUT /api/articles/:id
// @access  Private (author or admin)
const updateArticle = asyncHandler(async (req, res) => {
    let article = await Article.findById(req.params.id);
    if (!article) throw new AppError('Article not found', 404);

    // Check ownership
    if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        throw new AppError('Not authorized to update this article', 403);
    }

    article = await Article.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    sendSuccess(res, 200, 'Article updated', { article });
});

// @desc    Delete article
// @route   DELETE /api/articles/:id
// @access  Private (author or admin)
const deleteArticle = asyncHandler(async (req, res) => {
    const article = await Article.findById(req.params.id);
    if (!article) throw new AppError('Article not found', 404);

    if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        throw new AppError('Not authorized to delete this article', 403);
    }

    await Article.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'Article deleted');
});

module.exports = { getArticles, getArticle, createArticle, updateArticle, deleteArticle };
