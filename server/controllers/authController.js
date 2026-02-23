// ============================================
// server/controllers/authController.js
// ============================================
// WHY: Handles user authentication — register, login, logout, token refresh.
// DATA FLOW: 
//   Register: POST /api/auth/register → validate → hash password → save user → return tokens
//   Login:    POST /api/auth/login → validate → find user → compare password → return tokens
//   Refresh:  POST /api/auth/refresh → verify refresh token → issue new access token
// IMPORTS: User model, tokenUtils, asyncHandler, AppError
// ENV VARS: JWT_SECRET, JWT_REFRESH_SECRET (via tokenUtils)
// COMMON MISTAKE: Not invalidating refresh tokens on logout.
// ============================================

const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/responseFormatter');
const {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} = require('../utils/tokenUtils');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AppError('A user with this email already exists.', 409);
    }

    // Create user (password is hashed by pre-save hook in User model)
    const user = await User.create({ name, email, password });

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token in DB
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Audit log
    await AuditLog.create({
        action: 'REGISTER',
        user: user._id,
        resource: 'User',
        resourceId: user._id,
        details: `User registered: ${email}`,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
    });

    sendSuccess(res, 201, 'Registration successful', {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        accessToken,
        refreshToken,
    });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Find user with password field (normally excluded)
    const user = await User.findByCredentials(email);
    if (!user) {
        throw new AppError('Invalid email or password.', 401);
    }

    // Check if account is active
    if (!user.isActive) {
        throw new AppError('Account has been deactivated. Contact support.', 403);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new AppError('Invalid email or password.', 401);
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    // Update user
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Audit
    await AuditLog.create({
        action: 'LOGIN',
        user: user._id,
        resource: 'User',
        details: `User logged in: ${email}`,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
    });

    sendSuccess(res, 200, 'Login successful', {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        accessToken,
        refreshToken,
    });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (with valid refresh token)
const refreshAccessToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        throw new AppError('Refresh token is required.', 400);
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user and check stored refresh token
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
        throw new AppError('Invalid refresh token. Please log in again.', 401);
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user._id, user.role);

    sendSuccess(res, 200, 'Token refreshed', { accessToken: newAccessToken });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
    // Clear refresh token from DB
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });

    await AuditLog.create({
        action: 'LOGOUT',
        user: req.user._id,
        resource: 'User',
        details: 'User logged out',
        ipAddress: req.ip,
    });

    sendSuccess(res, 200, 'Logged out successfully');
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
    sendSuccess(res, 200, 'User profile', { user: req.user });
});

module.exports = { register, login, refreshAccessToken, logout, getMe };
