// ============================================
// server/models/Article.js
// ============================================
// WHY: Blog/article model for the learning content system.
// FEATURES: Categories mapped to learning levels, slug generation, view counting
// INDEXES: slug (unique), category, author
// CONNECTS TO: articleController.js, learning modules
// ============================================

const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Article title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
        type: String,
        unique: true,
        index: true,
    },
    content: {
        type: String,
        required: [true, 'Article content is required'],
    },
    excerpt: {
        type: String,
        maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    category: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'production', 'devops'],
        default: 'beginner',
        index: true,
    },
    tags: [{
        type: String,
        trim: true,
    }],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    isPublished: {
        type: Boolean,
        default: false,
    },
    views: {
        type: Number,
        default: 0,
    },
    // Code reveal: which components/files this article explains
    relatedComponents: [{
        componentId: String,
        filePath: String,
    }],
}, {
    timestamps: true,
});

// Auto-generate slug from title  
articleSchema.pre('save', function () {
    if (this.isModified('title')) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    // Auto-generate excerpt if not provided
    if (!this.excerpt && this.content) {
        this.excerpt = this.content.substring(0, 200) + '...';
    }
});

module.exports = mongoose.model('Article', articleSchema);
