// ============================================
// server/models/User.js
// ============================================
// WHY: User data model with authentication-ready schema.
// FEATURES: Password hashing (bcrypt), role-based access, timestamps
// INDEXES: email (unique) for fast lookups
// COMMON MISTAKE: Storing plain-text passwords. Always hash with bcrypt.
// CONNECTS TO: authController.js, userController.js
// ============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        index: true,  // Indexed for fast login lookups
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false,  // Never return password by default
    },
    role: {
        type: String,
        enum: ['user', 'moderator', 'admin'],
        default: 'user',
    },
    avatar: {
        type: String,
        default: null,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    lastLogin: {
        type: Date,
        default: null,
    },
    refreshToken: {
        type: String,
        select: false,
    },
}, {
    timestamps: true,  // Auto-adds createdAt, updatedAt
    toJSON: {
        transform(doc, ret) {
            delete ret.password;
            delete ret.refreshToken;
            delete ret.__v;
            return ret;
        }
    }
});

// Hash password before saving
userSchema.pre('save', async function () {
    // Only hash if password was modified
    if (!this.isModified('password')) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

// Instance method: Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Static method: Find by email (includes password for auth)
userSchema.statics.findByCredentials = async function (email) {
    return this.findOne({ email }).select('+password');
};

module.exports = mongoose.model('User', userSchema);
