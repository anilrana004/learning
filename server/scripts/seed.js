// ============================================
// server/scripts/seed.js — Database Seeder
// ============================================
// Run: npm run seed
// Creates: admin user, demo users, sample articles, demo order
// ============================================

const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Article = require('../models/Article');
const Order = require('../models/Order');
const AuditLog = require('../models/AuditLog');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nexuscore';

const seedUsers = [
    {
        name: 'Admin User',
        email: 'admin@nexuscore.dev',
        password: 'Admin123!',
        role: 'admin',
        isActive: true,
    },
    {
        name: 'Jane Developer',
        email: 'jane@nexuscore.dev',
        password: 'Jane1234!',
        role: 'moderator',
        isActive: true,
    },
    {
        name: 'Bob Learner',
        email: 'bob@nexuscore.dev',
        password: 'Bob12345!',
        role: 'user',
        isActive: true,
    },
    {
        name: 'Alice Student',
        email: 'alice@nexuscore.dev',
        password: 'Alice123!',
        role: 'user',
        isActive: true,
    },
];

const seedArticles = [
    {
        title: 'Getting Started with JWT Authentication',
        content: `# JWT Authentication from Scratch

JSON Web Tokens (JWT) are the industry standard for stateless authentication in modern web applications.

## How JWT Works

1. **User logs in** with email + password
2. **Server verifies** credentials against bcrypt hash
3. **Server generates** a signed JWT containing user ID + role
4. **Client stores** the token and sends it with every request
5. **Server verifies** the token signature on protected routes

## Access vs Refresh Tokens

- **Access Token**: Short-lived (15 min), sent with every API request
- **Refresh Token**: Long-lived (7 days), used only to get new access tokens

This dual-token approach balances security with user experience — users stay logged in without long-lived access tokens floating around.

## Implementation

\`\`\`javascript
// Generate tokens
const accessToken = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);
\`\`\`

## Common Mistakes

- Storing tokens in localStorage (vulnerable to XSS)
- Using the same secret for access and refresh tokens
- Not implementing token refresh (users get logged out every 15min)
- Returning different error messages for "user not found" vs "wrong password"`,
        category: 'beginner',
        tags: ['jwt', 'authentication', 'security', 'tokens'],
        isPublished: true,
        estimatedReadTime: 8,
        codeComponents: ['auth-login-page', 'auth-register-page'],
    },
    {
        title: 'Building REST APIs with Express.js',
        content: `# REST API Design with Express

Learn how to build production-ready RESTful APIs using Express.js with proper error handling, validation, and security middleware.

## Route Structure

\`\`\`
GET    /api/articles          → List (paginated)
GET    /api/articles/:slug    → Single item
POST   /api/articles          → Create (auth required)
PUT    /api/articles/:id      → Update (auth + ownership)
DELETE /api/articles/:id      → Delete (auth + ownership)
\`\`\`

## Middleware Chain

Every request passes through multiple middleware layers:
1. **Helmet** — Security headers
2. **CORS** — Cross-origin control
3. **Rate Limiter** — Prevent abuse
4. **Body Parser** — Parse JSON
5. **Auth** — Verify JWT (on protected routes)
6. **Validator** — Validate request data
7. **Controller** — Business logic
8. **Error Handler** — Catch and format errors

## The MVC Pattern

- **Model** → Mongoose schema (data structure + validation)
- **View** → API response (JSON in our case)
- **Controller** → Business logic (the "how")
- **Routes** → URL mapping (the "where")`,
        category: 'intermediate',
        tags: ['express', 'rest-api', 'middleware', 'mvc'],
        isPublished: true,
        estimatedReadTime: 12,
        codeComponents: ['crud-articles', 'error-handler'],
    },
    {
        title: 'Stripe Payment Integration Guide',
        content: `# Integrating Stripe Payments

Stripe Checkout is the fastest way to add payments to your app. Here's the complete flow.

## Payment Flow

1. User clicks "Pay" → Frontend sends items to your API
2. Your API creates a Stripe Checkout Session
3. User is redirected to Stripe's hosted payment page
4. After payment, Stripe sends a webhook to your server
5. Your server verifies the webhook signature and updates the order

## Critical: Webhook Verification

**Never trust client-side payment confirmation.** Always verify via webhooks:

\`\`\`javascript
const event = stripe.webhooks.constructEvent(
  req.body,     // Raw body (not JSON-parsed!)
  sig,          // Stripe-Signature header
  webhookSecret // Your webhook secret
);
\`\`\`

## Common Mistakes

- Not verifying webhook signatures (anyone could fake a payment confirmation)
- Parsing the webhook body as JSON before verification (breaks signature)
- Storing credit card numbers directly (never do this — use Stripe Elements)
- Not handling failed payments and edge cases`,
        category: 'advanced',
        tags: ['stripe', 'payments', 'webhooks', 'e-commerce'],
        isPublished: true,
        estimatedReadTime: 15,
        codeComponents: ['payment-checkout'],
    },
    {
        title: 'Centralized Error Handling in Express',
        content: `# Production Error Handling

A single error handler that catches everything — Mongoose errors, JWT errors, validation errors, and random crashes.

## The Pattern

\`\`\`javascript
// In your controller, just throw:
throw new AppError('Not found', 404);

// The error middleware catches it automatically
app.use((err, req, res, next) => {
  // Format and send response
});
\`\`\`

## Error Types to Handle

- **AppError** — Your custom operational errors (404, 400, 401, etc.)
- **ValidationError** — Mongoose validation failures
- **CastError** — Invalid MongoDB ObjectId
- **11000** — Duplicate key (unique constraint violation)
- **JsonWebTokenError** — Invalid JWT
- **TokenExpiredError** — Expired JWT

## Dev vs Production

In development: show full stack traces and debug info.
In production: hide internal details, show friendly messages.`,
        category: 'production',
        tags: ['error-handling', 'middleware', 'production', 'debugging'],
        isPublished: true,
        estimatedReadTime: 10,
        codeComponents: ['error-handler'],
    },
    {
        title: 'MongoDB Schema Design Patterns',
        content: `# Mongoose Schema Best Practices

How to design schemas that scale, validate correctly, and integrate with your API.

## Key Patterns

### 1. Pre-save Hooks
\`\`\`javascript
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
\`\`\`

### 2. Virtual Fields
\`\`\`javascript
articleSchema.virtual('readingTime').get(function() {
  return Math.ceil(this.content.length / 1000);
});
\`\`\`

### 3. Indexes for Performance
\`\`\`javascript
articleSchema.index({ title: 'text', content: 'text' }); // Full-text search
articleSchema.index({ slug: 1 }, { unique: true });       // Fast lookups
\`\`\`

### 4. Safe JSON Serialization
Never expose passwords, refresh tokens, or internal fields in API responses.`,
        category: 'intermediate',
        tags: ['mongodb', 'mongoose', 'schema', 'database'],
        isPublished: true,
        estimatedReadTime: 11,
        codeComponents: ['crud-articles'],
    },
    {
        title: 'Docker for Node.js Applications',
        content: `# Containerizing Your Full-Stack App

Docker ensures your app runs the same everywhere — your laptop, CI/CD, and production.

## Dockerfile Anatomy

\`\`\`dockerfile
FROM node:20-alpine       # Lightweight base image
WORKDIR /app              # Set working directory
COPY package*.json ./     # Copy dependency files first (cache layer)
RUN npm ci --only=prod    # Install only production deps
COPY . .                  # Copy application code
EXPOSE 5000               # Document the port
CMD ["node", "server.js"] # Start the app
\`\`\`

## Docker Compose

Orchestrate multiple services (API + DB + Client) with one command:
\`docker-compose up\`

## Best Practices

- Use multi-stage builds to reduce image size
- Never run as root in containers
- Use .dockerignore to exclude node_modules
- Pin dependency versions for reproducibility`,
        category: 'devops',
        tags: ['docker', 'containers', 'deployment', 'devops'],
        isPublished: true,
        estimatedReadTime: 13,
        codeComponents: [],
    },
    {
        title: 'Role-Based Access Control (RBAC)',
        content: `# Implementing RBAC

Protect routes based on user roles: admin, moderator, user.

## The Middleware Pattern

\`\`\`javascript
const roleGuard = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    throw new AppError('Forbidden', 403);
  }
  next();
};

// Usage:
router.delete('/users/:id', protect, roleGuard('admin'), deleteUser);
\`\`\`

## Role Hierarchy

- **user** — Can read public content, manage own profile
- **moderator** — Can manage articles, moderate content
- **admin** — Full access to everything

## Security Considerations

- Always check roles server-side, never trust the client
- Log all admin actions to the audit trail
- Implement the principle of least privilege`,
        category: 'advanced',
        tags: ['rbac', 'authorization', 'security', 'middleware'],
        isPublished: true,
        estimatedReadTime: 9,
        codeComponents: ['dashboard-main'],
    },
    {
        title: 'State Management with Zustand',
        content: `# Zustand: Lightweight State for React

Zustand is a tiny (~1KB) state management library that replaces Redux without the boilerplate.

## Why Zustand over Redux?

- No providers, no context wrappers
- No action types, reducers, or dispatch
- Works with React concurrent features
- Supports middleware (persist, devtools, immer)

## Store Pattern

\`\`\`javascript
const useStore = create((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  
  // Computed values using get()
  isAdmin: () => get().user?.role === 'admin',
}));
\`\`\`

## Best Practices

- Keep stores small and focused
- Use selectors to prevent unnecessary re-renders
- Combine multiple stores if needed`,
        category: 'intermediate',
        tags: ['zustand', 'state-management', 'react', 'frontend'],
        isPublished: true,
        estimatedReadTime: 7,
        codeComponents: ['nav-header', 'dashboard-main'],
    },
];

const seed = async () => {
    try {
        console.log('🌱 Starting database seed...\n');

        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await Promise.all([
            User.deleteMany({}),
            Article.deleteMany({}),
            Order.deleteMany({}),
            AuditLog.deleteMany({}),
        ]);
        console.log('   Done.\n');

        // Create users
        console.log('👤 Creating users...');
        const createdUsers = [];
        for (const userData of seedUsers) {
            const user = await User.create(userData);
            createdUsers.push(user);
            console.log(`   ✅ ${user.name} (${user.email}) — role: ${user.role}`);
        }
        console.log('');

        const admin = createdUsers[0];
        const jane = createdUsers[1];

        // Create articles
        console.log('📄 Creating articles...');
        const createdArticles = [];
        for (const articleData of seedArticles) {
            const article = await Article.create({
                ...articleData,
                author: articleData.category === 'beginner' ? jane._id : admin._id,
                views: Math.floor(Math.random() * 2000) + 100,
            });
            createdArticles.push(article);
            console.log(`   ✅ "${article.title}" [${article.category}]`);
        }
        console.log('');

        // Create demo order
        console.log('💳 Creating demo order...');
        const order = await Order.create({
            user: createdUsers[2]._id,
            items: [
                { name: 'Pro Plan — Monthly', description: 'Full platform access', price: 2900, quantity: 1 },
            ],
            totalAmount: 2900,
            status: 'completed',
            paidAt: new Date(),
        });
        console.log(`   ✅ Order ${order._id} — $29.00 (completed)\n`);

        // Create audit logs
        console.log('📋 Creating audit logs...');
        await AuditLog.create([
            { action: 'REGISTER', user: admin._id, resource: 'User', resourceId: admin._id, details: 'Seed: Admin registered' },
            { action: 'LOGIN', user: admin._id, resource: 'User', details: 'Seed: Admin login' },
            { action: 'CREATE', user: admin._id, resource: 'Article', details: 'Seed: Articles created' },
            { action: 'PAYMENT', user: createdUsers[2]._id, resource: 'Order', resourceId: order._id, details: 'Seed: Demo payment' },
        ]);
        console.log('   ✅ 4 audit log entries\n');

        // Summary
        console.log('═══════════════════════════════════════════');
        console.log('  🌱 SEED COMPLETE');
        console.log('═══════════════════════════════════════════');
        console.log(`  👤 Users:    ${createdUsers.length}`);
        console.log(`  📄 Articles: ${createdArticles.length}`);
        console.log(`  💳 Orders:   1`);
        console.log(`  📋 Audits:   4`);
        console.log('');
        console.log('  🔑 Login Credentials:');
        console.log('  ─────────────────────');
        console.log('  Admin:     admin@nexuscore.dev / Admin123!');
        console.log('  Moderator: jane@nexuscore.dev  / Jane1234!');
        console.log('  User:      bob@nexuscore.dev   / Bob12345!');
        console.log('  User:      alice@nexuscore.dev / Alice123!');
        console.log('═══════════════════════════════════════════\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
};

seed();
