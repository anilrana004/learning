// ============================================
// server/middleware/validator.js
// ============================================
// WHY: Validates incoming request data before it reaches controllers.
// IMPORTS: express-validator
// COMMON MISTAKE: Validating in the controller mixes concerns.
// ============================================

const { body, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Middleware to check validation results
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const details = errors.array().map(e => ({
            field: e.path,
            message: e.msg,
            value: e.value,
        }));
        throw new AppError('Validation failed', 400, details);
    }
    next();
};

// Reusable validation chains
const registerRules = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number'),
];

const loginRules = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required'),
];

const articleRules = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    body('content')
        .trim()
        .notEmpty().withMessage('Content is required')
        .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
    body('category')
        .optional()
        .isIn(['beginner', 'intermediate', 'advanced', 'production', 'devops'])
        .withMessage('Invalid category'),
];

module.exports = { validate, registerRules, loginRules, articleRules };
