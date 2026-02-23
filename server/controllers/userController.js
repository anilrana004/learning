// ============================================
// server/controllers/userController.js
// ============================================
// WHY: CRUD operations for user management (admin).
// DATA FLOW: GET/PUT/DELETE /api/users/:id → auth → roleGuard → controller → User model
// COMMON MISTAKE: Letting users update their own role. Only admins should do that.
// ============================================

const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated } = require('../utils/responseFormatter');

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
        filter.$or = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
        ];
    }

    const [users, total] = await Promise.all([
        User.find(filter).skip(skip).limit(limit).sort('-createdAt'),
        User.countDocuments(filter),
    ]);

    sendPaginated(res, users, page, limit, total);
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
const getUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    sendSuccess(res, 200, 'User found', { user });
});

// @desc    Update user (admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
    const { name, email, role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { name, email, role, isActive },
        { new: true, runValidators: true }
    );

    if (!user) throw new AppError('User not found', 404);
    sendSuccess(res, 200, 'User updated', { user });
});

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    sendSuccess(res, 200, 'User deleted');
});

module.exports = { getAllUsers, getUser, updateUser, deleteUser };
