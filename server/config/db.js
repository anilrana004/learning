// ============================================
// server/config/db.js
// ============================================
// WHY: Isolates database connection logic from the server entry point.
// IMPORTS: mongoose (ODM for MongoDB)
// CONNECTS TO: MongoDB via MONGODB_URI from env.js
// COMMON MISTAKE: Not handling connection errors or retries.
// BEST PRACTICE: Use connection events for monitoring. Graceful shutdown on SIGTERM.
// ============================================

const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(config.MONGODB_URI, {
            // Mongoose 7+ uses these defaults, but explicit is better
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Connection event monitoring
        mongoose.connection.on('error', (err) => {
            console.error(`❌ MongoDB connection error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB disconnected. Attempting reconnect...');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected');
        });

        return conn;
    } catch (error) {
        console.error(`❌ MongoDB connection failed: ${error.message}`);
        console.error('   → Make sure MongoDB is running locally or provide a valid MONGODB_URI');
        // Don't exit — let the server run without DB for code reveal features
        return null;
    }
};

module.exports = connectDB;
