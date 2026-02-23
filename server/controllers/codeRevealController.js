// ============================================
// server/controllers/codeRevealController.js
// ============================================
// WHY: ⭐ CORE FEATURE — Serves the actual source code of the platform
//      so students can see real production code for any component.
// DATA FLOW: Frontend click → GET /api/code-reveal/:componentId → Read file → Return code + metadata
// This is what makes this a LEARNING platform, not just a web app.
// ============================================

const fs = require('fs');
const path = require('path');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/responseFormatter');

// ⭐ CODE REGISTRY — Maps component IDs to their actual source files and metadata
// This is the brain of the code-reveal system
const CODE_REGISTRY = {
    // === AUTHENTICATION MODULE ===
    'auth-login-page': {
        title: 'Login Page',
        category: 'authentication',
        level: 'beginner',
        frontend: {
            path: 'client/src/app/(auth)/login/page.js',
            description: 'Login form with email/password, client-side validation, and API integration',
        },
        backend: {
            path: 'server/controllers/authController.js',
            function: 'login',
            description: 'Handles login: finds user, compares bcrypt hash, returns JWT tokens',
        },
        route: {
            method: 'POST',
            endpoint: '/api/auth/login',
            path: 'server/routes/authRoutes.js',
        },
        schema: {
            path: 'server/models/User.js',
            description: 'User schema with bcrypt pre-save hook and password comparison method',
        },
        middleware: ['validator.js (loginRules)', 'rateLimiter.js (authLimiter)'],
        envVars: ['JWT_SECRET', 'JWT_EXPIRE'],
        dataFlow: [
            'User submits login form',
            'Frontend sends POST /api/auth/login with email + password',
            'authLimiter middleware checks rate limit (10/15min)',
            'loginRules validator checks email format and password presence',
            'authController.login() finds user by email',
            'bcrypt.compare() verifies password hash',
            'JWT access token (15min) + refresh token (7d) generated',
            'Tokens returned to frontend',
            'Frontend stores tokens in Zustand + localStorage',
        ],
        commonMistakes: [
            'Storing passwords in plain text instead of hashing with bcrypt',
            'Using the same secret for access and refresh tokens',
            'Not rate-limiting login endpoints (allows brute force)',
            'Returning "user not found" vs "wrong password" separately (reveals account existence)',
        ],
        bestPractices: [
            'Use HttpOnly cookies for refresh tokens in production',
            'Implement account lockout after N failed attempts',
            'Log all auth events to audit trail',
            'Short access tokens (15min) with silent refresh',
        ],
    },

    'auth-register-page': {
        title: 'Registration Page',
        category: 'authentication',
        level: 'beginner',
        frontend: {
            path: 'client/src/app/(auth)/register/page.js',
            description: 'Registration form with name, email, password + validation',
        },
        backend: {
            path: 'server/controllers/authController.js',
            function: 'register',
            description: 'Creates user, hashes password, returns JWT tokens',
        },
        route: {
            method: 'POST',
            endpoint: '/api/auth/register',
            path: 'server/routes/authRoutes.js',
        },
        schema: {
            path: 'server/models/User.js',
        },
        middleware: ['validator.js (registerRules)'],
        envVars: ['JWT_SECRET', 'JWT_REFRESH_SECRET'],
        dataFlow: [
            'User fills registration form',
            'Client-side validation (required fields, password strength)',
            'POST /api/auth/register with name, email, password',
            'registerRules validates: email format, password 8+ chars, uppercase, number',
            'Check if email already exists (unique constraint)',
            'bcrypt.genSalt(12) + bcrypt.hash() via pre-save hook',
            'User document saved to MongoDB',
            'JWT tokens generated and returned',
            'Audit log created for REGISTER event',
        ],
        commonMistakes: [
            'Salt rounds too low (use 10-12 minimum)',
            'Not checking for existing email before create (rely on MongoDB unique index)',
            'Not validating password strength on both client AND server',
        ],
    },

    // === CRUD MODULE ===
    'crud-articles': {
        title: 'Article CRUD',
        category: 'crud',
        level: 'intermediate',
        frontend: {
            path: 'client/src/components/modules/CrudTable.jsx',
            description: 'Data table with create, edit, delete actions and pagination',
        },
        backend: {
            path: 'server/controllers/articleController.js',
            description: 'Full CRUD with search, pagination, and ownership checks',
        },
        route: {
            method: 'GET|POST|PUT|DELETE',
            endpoint: '/api/articles',
            path: 'server/routes/articleRoutes.js',
        },
        schema: {
            path: 'server/models/Article.js',
            description: 'Article schema with auto-slug, categories, view counting',
        },
        middleware: ['auth.js (protect)', 'validator.js (articleRules)'],
        envVars: [],
        dataFlow: [
            'Dashboard loads → GET /api/articles?page=1&limit=10',
            'Auth middleware verifies JWT token',
            'Controller queries MongoDB with pagination',
            'Results returned with meta (total, pages)',
            'Create: POST with title, content, category',
            'Update: PUT /api/articles/:id (checks ownership)',
            'Delete: DELETE /api/articles/:id (checks ownership or admin)',
        ],
    },

    // === PAYMENT MODULE ===
    'payment-checkout': {
        title: 'Payment Checkout',
        category: 'payment',
        level: 'advanced',
        frontend: {
            path: 'client/src/app/payments/page.js',
            description: 'Payment page with Stripe checkout integration',
        },
        backend: {
            path: 'server/controllers/paymentController.js',
            function: 'createCheckoutSession',
            description: 'Creates Stripe Checkout Session and pending Order',
        },
        route: {
            method: 'POST',
            endpoint: '/api/payments/create-session',
            path: 'server/routes/paymentRoutes.js',
        },
        schema: {
            path: 'server/models/Order.js',
            description: 'Order schema with Stripe IDs, status tracking, items array',
        },
        middleware: ['auth.js (protect)'],
        envVars: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'CLIENT_URL'],
        dataFlow: [
            'User clicks "Pay" button',
            'Frontend sends POST /api/payments/create-session with items',
            'Backend creates Order document (status: pending)',
            'Backend creates Stripe Checkout Session',
            'Session URL returned to frontend',
            'User redirected to Stripe payment page',
            'User completes payment',
            'Stripe sends webhook to POST /api/payments/webhook',
            'Backend verifies webhook signature with STRIPE_WEBHOOK_SECRET',
            'Order status updated to "completed"',
            'User redirected to success page',
        ],
        commonMistakes: [
            'Not verifying webhook signatures (critical security flaw)',
            'Trusting client-side payment confirmation without webhook',
            'Storing card details directly (never do this, use Stripe)',
            'Not handling payment failures and edge cases',
        ],
    },

    // === DASHBOARD MODULE ===
    'dashboard-main': {
        title: 'User Dashboard',
        category: 'dashboard',
        level: 'intermediate',
        frontend: {
            path: 'client/src/app/dashboard/page.js',
            description: 'Dashboard with stats widgets, recent articles, and quick actions',
        },
        backend: {
            path: 'server/controllers/userController.js',
            description: 'User data endpoints for dashboard widgets',
        },
        dataFlow: [
            'Dashboard page loads',
            'useAuth() hook checks authentication state',
            'Multiple parallel API calls: GET /api/auth/me, GET /api/articles?limit=5',
            'Zustand store updated with user data',
            'Components render with loading states',
        ],
    },

    // === NAVBAR ===
    'nav-header': {
        title: 'Navigation Bar',
        category: 'layout',
        level: 'beginner',
        frontend: {
            path: 'client/src/components/layout/Navbar.jsx',
            description: 'Responsive navbar with auth state, mobile menu, and dev mode toggle',
        },
        dataFlow: [
            'Navbar reads auth state from Zustand store',
            'Conditionally renders Login/Register or User menu',
            'Dev Mode toggle changes global state',
            'Mobile hamburger menu with slide-in animation',
        ],
    },

    // === ERROR HANDLING ===
    'error-handler': {
        title: 'Centralized Error Handler',
        category: 'backend',
        level: 'production',
        backend: {
            path: 'server/middleware/errorHandler.js',
            description: 'Catches all errors, formats responses, hides stack in production',
        },
        dataFlow: [
            'Any controller throws AppError or unexpected error',
            'Express forwards to error middleware (4 params)',
            'Identifies error type: Mongoose, JWT, custom, or unknown',
            'Formats consistent JSON response with status code',
            'In dev: includes stack trace and debug info',
            'In prod: hides internal details',
        ],
        commonMistakes: [
            'Not having a centralized error handler (duplicating try/catch in every route)',
            'Leaking stack traces in production responses',
            'Not distinguishing operational vs programming errors',
        ],
    },

    // === STATE MANAGEMENT ===
    'state-zustand': {
        title: 'Zustand State Store',
        category: 'frontend',
        level: 'intermediate',
        frontend: {
            path: 'client/src/lib/store.js',
            description: 'Lightweight global state: auth, dev mode, code reveal, toasts, error sim',
        },
        dataFlow: [
            'Components import useStore() hook',
            'Zustand creates a single store with no Provider wrapper needed',
            'State changes trigger re-renders only in subscribed components',
            'Auth state persisted to localStorage',
            'Dev mode toggle changes UI overlay behavior globally',
            'Code reveal panel state managed here (open/close/loading)',
            'Toast notifications auto-dismiss after 4 seconds',
        ],
        commonMistakes: [
            'Using Redux when Zustand is simpler (1KB vs 20KB+)',
            'Not using selectors — subscribing to entire store causes unnecessary re-renders',
            'Mutating state directly instead of using set()',
            'Not handling SSR — localStorage is unavailable on server',
        ],
        bestPractices: [
            'Keep stores small and focused',
            'Use selectors: useStore(state => state.user) instead of useStore()',
            'Separate concerns into multiple stores if needed',
            'Use middleware (persist, devtools) for advanced features',
        ],
    },

    // === API CLIENT ===
    'api-client': {
        title: 'Axios API Client',
        category: 'frontend',
        level: 'intermediate',
        frontend: {
            path: 'client/src/lib/api.js',
            description: 'Centralized HTTP client with JWT injection and silent token refresh',
        },
        dataFlow: [
            'Component calls api.get("/articles")',
            'Request interceptor attaches Bearer token from localStorage',
            'Request sent to Express server',
            'If 401 response: refresh interceptor activates',
            'Sends refresh token to POST /api/auth/refresh',
            'New access token received and stored',
            'Original failed request retried with new token',
            'If refresh also fails: redirect to /login',
            'Queue mechanism prevents multiple parallel refresh calls',
        ],
        commonMistakes: [
            'Not implementing token refresh — users get logged out every 15min',
            'Multiple 401 responses triggering multiple refresh calls simultaneously',
            'Not queuing failed requests while refresh is in progress',
            'Hardcoding API URLs instead of using environment variables',
        ],
        bestPractices: [
            'Use interceptors for cross-cutting concerns (auth, logging)',
            'Implement request queuing during token refresh',
            'Set reasonable timeouts (10s for most requests)',
            'Handle network errors gracefully with user-friendly messages',
        ],
    },

    // === RATE LIMITING ===
    'rate-limiter': {
        title: 'Rate Limiting',
        category: 'security',
        level: 'production',
        backend: {
            path: 'server/middleware/rateLimiter.js',
            description: 'Dual rate limiters: general API (100/15min) and strict auth (10/15min)',
        },
        dataFlow: [
            'Request hits Express server',
            'Rate limiter checks IP address against in-memory store',
            'If under limit: request proceeds, counter incremented',
            'If over limit: 429 Too Many Requests returned',
            'Auth endpoints have stricter limits (10 req/15min)',
            'Window resets after 15 minutes',
        ],
        commonMistakes: [
            'Not rate-limiting at all (allows brute force and DDoS)',
            'Using the same limits for auth and general endpoints',
            'In-memory store resets on server restart — use Redis in production',
            'Not including rate limit headers in response (X-RateLimit-*)',
        ],
        bestPractices: [
            'Stricter limits on auth endpoints (login, register)',
            'Use Redis or external store for distributed rate limiting',
            'Include rate limit info in response headers',
            'Consider rate limiting by user ID (not just IP) for authenticated routes',
        ],
    },

    // === TOKEN REFRESH FLOW ===
    'token-refresh': {
        title: 'Token Refresh Flow',
        category: 'authentication',
        level: 'advanced',
        frontend: {
            path: 'client/src/lib/api.js',
            description: 'Silent token refresh with request queuing',
        },
        backend: {
            path: 'server/controllers/authController.js',
            function: 'refreshAccessToken',
            description: 'Verifies refresh token, issues new access token',
        },
        route: {
            method: 'POST',
            endpoint: '/api/auth/refresh',
            path: 'server/routes/authRoutes.js',
        },
        schema: {
            path: 'server/models/User.js',
            description: 'User schema stores hashed refresh token',
        },
        middleware: [],
        envVars: ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'JWT_EXPIRE', 'JWT_REFRESH_EXPIRE'],
        dataFlow: [
            'Access token expires (15min lifetime)',
            'API call returns 401 Unauthorized',
            'Axios interceptor catches the 401',
            'Sends refresh token to POST /api/auth/refresh',
            'Server verifies refresh token JWT signature',
            'Server checks stored refresh token matches (prevents reuse)',
            'New access token generated and returned',
            'Original request retried with new token',
            'If refresh fails: user redirected to login',
        ],
        commonMistakes: [
            'Not implementing refresh tokens — users re-login every 15min',
            'Storing refresh tokens in localStorage (should be HttpOnly cookie in prod)',
            'Not invalidating refresh tokens on logout',
            'Allowing old refresh tokens after rotation (token reuse attack)',
        ],
        bestPractices: [
            'Rotate refresh tokens on each use',
            'Store refresh tokens in HttpOnly, Secure, SameSite cookies',
            'Detect token reuse and invalidate all user sessions',
            'Keep access token lifetime short (15min or less)',
        ],
    },

    // === DOCKER ===
    'docker-setup': {
        title: 'Docker Containerization',
        category: 'devops',
        level: 'devops',
        frontend: {
            path: 'client/Dockerfile',
            description: 'Multi-stage Next.js Dockerfile with standalone output',
        },
        backend: {
            path: 'server/Dockerfile',
            description: 'Multi-stage Express Dockerfile — non-root user, health checks',
        },
        schema: {
            path: 'docker-compose.yml',
            description: 'Full stack orchestration: MongoDB + API + Client with networking',
        },
        dataFlow: [
            'docker-compose up starts all 3 services',
            'MongoDB starts first (health check: ping)',
            'API waits for MongoDB health, then starts',
            'Client waits for API health, then starts',
            'All services join nexuscore-net bridge network',
            'API connects to MongoDB via internal DNS: mongodb://mongo:27017',
            'Client connects to API via http://api:5000 (internal) or http://localhost:5000 (browser)',
            'MongoDB data persisted in docker volume',
        ],
        commonMistakes: [
            'Running containers as root (security risk)',
            'Not using multi-stage builds (huge image sizes)',
            'Including node_modules in Docker context (use .dockerignore)',
            'Not setting up health checks (containers marked healthy immediately)',
            'Hardcoding localhost URLs (won\'t work between containers)',
        ],
        bestPractices: [
            'Use alpine base images for smaller sizes',
            'Multi-stage builds: deps → build → production',
            'Always run as non-root user',
            'Pin base image versions for reproducibility',
            'Use docker-compose for local development',
        ],
    },

    // === ADMIN PANEL ===
    'admin-panel': {
        title: 'Admin Panel',
        category: 'admin',
        level: 'advanced',
        frontend: {
            path: 'client/src/app/admin/page.js',
            description: 'Admin dashboard with user management, search, and analytics',
        },
        backend: {
            path: 'server/controllers/userController.js',
            description: 'Admin CRUD: list/search/update/delete users with pagination',
        },
        route: {
            method: 'GET|PUT|DELETE',
            endpoint: '/api/users',
            path: 'server/routes/userRoutes.js',
        },
        schema: {
            path: 'server/models/User.js',
            description: 'User schema with role field and isActive toggle',
        },
        middleware: ['auth.js (protect)', 'roleGuard.js (admin)'],
        envVars: [],
        dataFlow: [
            'Admin navigates to /admin',
            'Frontend checks user.role === "admin"',
            'GET /api/users sent with JWT token',
            'auth middleware verifies token',
            'roleGuard middleware checks role === "admin"',
            'userController queries User collection with pagination',
            'Search filter applied if query param present',
            'Results returned with pagination meta',
            'Admin can edit roles, toggle active status, delete users',
        ],
        commonMistakes: [
            'Only checking admin role on frontend (easily bypassed)',
            'Allowing admins to delete their own account',
            'Not logging admin actions to audit trail',
            'Exposing sensitive fields (password hash) in admin API',
        ],
        bestPractices: [
            'Always enforce role checks server-side with middleware',
            'Log every admin action to AuditLog collection',
            'Require re-authentication for sensitive admin actions',
            'Implement super-admin role for managing other admins',
        ],
    },

    // === API DOCS ===
    'api-docs': {
        title: 'API Documentation',
        category: 'frontend',
        level: 'intermediate',
        frontend: {
            path: 'client/src/app/api-docs/page.js',
            description: 'Interactive API explorer with try-it-out functionality',
        },
        backend: {
            path: 'server/server.js',
            description: 'Auto-generated /api/docs endpoint listing all routes',
        },
        dataFlow: [
            'User opens /api-docs page',
            'Page renders all endpoint groups with methods and paths',
            'User clicks "Try" on any endpoint',
            'Frontend sends actual HTTP request to that endpoint',
            'Response displayed in JSON viewer panel',
            'Auth/Admin badges indicate required permissions',
            'Request bodies shown as editable JSON snippets',
        ],
    },

    // === AUDIT LOGGING ===
    'audit-log': {
        title: 'Audit Trail',
        category: 'security',
        level: 'production',
        backend: {
            path: 'server/controllers/authController.js',
            description: 'Audit logs created on register, login, logout, and payment events',
        },
        schema: {
            path: 'server/models/AuditLog.js',
            description: 'Time-stamped audit entries with auto-expiry (90 days TTL)',
        },
        dataFlow: [
            'User performs sensitive action (login, register, payment)',
            'Controller creates AuditLog document',
            'Captures: action, userId, resource, IP address, user agent',
            'MongoDB TTL index auto-deletes entries after 90 days',
            'Admin can query audit logs for security investigations',
        ],
        commonMistakes: [
            'Not logging security events (impossible to investigate breaches)',
            'Logging too much data (privacy concerns, GDPR)',
            'Not setting TTL (audit table grows forever)',
            'Storing audit logs in the same DB as user data (should be separate in production)',
        ],
        bestPractices: [
            'Log all auth events: login, logout, register, password change',
            'Log all admin actions: user updates, deletions',
            'Include IP address and user agent for forensics',
            'Set retention policies (90 days default, adjust per regulation)',
            'Consider write-once storage for compliance',
        ],
    },

    // === CORS ===
    'cors-config': {
        title: 'CORS Configuration',
        category: 'security',
        level: 'production',
        backend: {
            path: 'server/config/cors.js',
            description: 'Production-safe CORS with allowed origins and credential support',
        },
        dataFlow: [
            'Browser sends preflight OPTIONS request',
            'Express cors middleware checks origin against allowlist',
            'If allowed: Access-Control-Allow-Origin header set',
            'Credentials: true enables cookies/auth headers cross-origin',
            'If not allowed: CORS error in browser console',
        ],
        commonMistakes: [
            'Setting origin to * in production (allows any website to call your API)',
            'Not enabling credentials (cookies/auth headers blocked)',
            'Forgetting to handle preflight OPTIONS requests',
            'Not including all frontend origins in allowlist',
        ],
    },

    // === MONACO EDITOR ===
    'monaco-editor': {
        title: 'Monaco Code Editor',
        category: 'frontend',
        level: 'advanced',
        frontend: {
            path: 'client/src/components/editor/MonacoCodeViewer.jsx',
            description: 'VS Code editor engine with custom theme, edit/run/copy/fullscreen',
        },
        dataFlow: [
            'Code reveal panel opens',
            'Monaco editor lazy-loaded (dynamic import, ~2MB)',
            'Custom NexusCore theme applied (indigo accent colors)',
            'Code displayed with syntax highlighting',
            'User can toggle edit mode',
            'Run button executes JS in sandboxed eval()',
            'Output panel shows console.log results or errors',
            'Copy/download/fullscreen controls available',
        ],
        commonMistakes: [
            'Importing Monaco statically (bloats initial bundle by 2MB)',
            'Not disabling SSR (Monaco requires browser APIs)',
            'Using eval() without sandboxing (security risk in production)',
            'Not handling editor disposal on unmount (memory leak)',
        ],
    },
};

// @desc    Get code reveal data for a component
// @route   GET /api/code-reveal/:componentId
// @access  Public
const getComponentCode = asyncHandler(async (req, res) => {
    const { componentId } = req.params;

    const component = CODE_REGISTRY[componentId];
    if (!component) {
        throw new AppError(`Component '${componentId}' not found in registry`, 404);
    }

    // Read actual source files
    const sourceCode = {};

    const readSourceFile = (filePath) => {
        try {
            const fullPath = path.join(__dirname, '..', '..', filePath);
            return fs.readFileSync(fullPath, 'utf8');
        } catch {
            return `// File not found: ${filePath}\n// This file would exist in the full deployment`;
        }
    };

    if (component.frontend) {
        sourceCode.frontend = readSourceFile(component.frontend.path);
    }
    if (component.backend) {
        sourceCode.backend = readSourceFile(component.backend.path);
    }
    if (component.schema) {
        sourceCode.schema = readSourceFile(component.schema.path);
    }
    if (component.route) {
        sourceCode.route = readSourceFile(component.route.path);
    }

    sendSuccess(res, 200, 'Component code retrieved', {
        ...component,
        sourceCode,
    });
});

// @desc    Get all registered components
// @route   GET /api/code-reveal
// @access  Public
const getAllComponents = asyncHandler(async (req, res) => {
    const components = Object.entries(CODE_REGISTRY).map(([id, data]) => ({
        id,
        title: data.title,
        category: data.category,
        level: data.level,
    }));

    sendSuccess(res, 200, 'All components', { components });
});

// @desc    Get component registry (for learning modules)
// @route   GET /api/code-reveal/registry
// @access  Public
const getRegistry = asyncHandler(async (req, res) => {
    sendSuccess(res, 200, 'Code registry', { registry: CODE_REGISTRY });
});

module.exports = { getComponentCode, getAllComponents, getRegistry, CODE_REGISTRY };
