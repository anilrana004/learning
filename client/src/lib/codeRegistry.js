// ============================================
// client/src/lib/codeRegistry.js — Client-Side Code Registry
// ============================================
// WHY: Maps every interactive UI section to its code-reveal component ID.
// When Dev Mode is on, clicking any section triggers this lookup
// and opens the code reveal panel with the right data.
// ============================================

export const CODE_SECTIONS = {
    // Auth
    'auth-login-page': {
        title: 'Login System',
        icon: '🔐',
        description: 'JWT authentication with bcrypt hashing',
        level: 'beginner',
        category: 'authentication',
    },
    'auth-register-page': {
        title: 'Registration Flow',
        icon: '📝',
        description: 'User registration with validation',
        level: 'beginner',
        category: 'authentication',
    },

    // CRUD
    'crud-articles': {
        title: 'Article CRUD',
        icon: '📄',
        description: 'Full create/read/update/delete with pagination',
        level: 'intermediate',
        category: 'crud',
    },

    // Payment
    'payment-checkout': {
        title: 'Stripe Payment',
        icon: '💳',
        description: 'Stripe checkout with webhook verification',
        level: 'advanced',
        category: 'payment',
    },

    // Dashboard
    'dashboard-main': {
        title: 'User Dashboard',
        icon: '📊',
        description: 'Stats widgets with parallel API calls',
        level: 'intermediate',
        category: 'dashboard',
    },

    // Navigation
    'nav-header': {
        title: 'Navigation Bar',
        icon: '🧭',
        description: 'Responsive navbar with auth state',
        level: 'beginner',
        category: 'layout',
    },

    // Error Handling
    'error-handler': {
        title: 'Error Handler',
        icon: '⚠️',
        description: 'Centralized error middleware',
        level: 'production',
        category: 'backend',
    },

    // State Management
    'state-zustand': {
        title: 'Zustand Store',
        icon: '🧠',
        description: 'Lightweight global state management',
        level: 'intermediate',
        category: 'frontend',
    },

    // API Client
    'api-client': {
        title: 'Axios Client',
        icon: '🔗',
        description: 'HTTP client with silent token refresh',
        level: 'intermediate',
        category: 'frontend',
    },

    // Rate Limiting
    'rate-limiter': {
        title: 'Rate Limiting',
        icon: '🛡️',
        description: 'Brute force protection middleware',
        level: 'production',
        category: 'security',
    },

    // Token Refresh
    'token-refresh': {
        title: 'Token Refresh',
        icon: '🔄',
        description: 'Silent JWT refresh with request queuing',
        level: 'advanced',
        category: 'authentication',
    },

    // Docker
    'docker-setup': {
        title: 'Docker Setup',
        icon: '🐳',
        description: 'Multi-stage builds and docker-compose orchestration',
        level: 'devops',
        category: 'devops',
    },

    // Admin Panel
    'admin-panel': {
        title: 'Admin Panel',
        icon: '👑',
        description: 'Protected admin dashboard with RBAC',
        level: 'advanced',
        category: 'admin',
    },

    // API Docs
    'api-docs': {
        title: 'API Explorer',
        icon: '📡',
        description: 'Interactive API documentation with try-it-out',
        level: 'intermediate',
        category: 'frontend',
    },

    // Audit Log
    'audit-log': {
        title: 'Audit Trail',
        icon: '📋',
        description: 'Security event logging with TTL',
        level: 'production',
        category: 'security',
    },

    // CORS
    'cors-config': {
        title: 'CORS Config',
        icon: '🌐',
        description: 'Cross-origin security configuration',
        level: 'production',
        category: 'security',
    },

    // Monaco Editor
    'monaco-editor': {
        title: 'Code Editor',
        icon: '✏️',
        description: 'VS Code editor with custom theme',
        level: 'advanced',
        category: 'frontend',
    },
};

export const LEARNING_MODULES = [
    {
        id: 'beginner',
        title: 'Beginner',
        subtitle: 'Foundations',
        color: '#10b981',
        components: ['auth-login-page', 'auth-register-page', 'nav-header'],
        topics: ['React Components', 'Routing', 'Environment Setup', 'HTML/CSS/JS'],
    },
    {
        id: 'intermediate',
        title: 'Intermediate',
        subtitle: 'Full Stack',
        color: '#6366f1',
        components: ['crud-articles', 'dashboard-main', 'state-zustand', 'api-client', 'api-docs'],
        topics: ['Zustand State', 'API Integration', 'Form Validation', 'Error Handling'],
    },
    {
        id: 'advanced',
        title: 'Advanced',
        subtitle: 'Production Features',
        color: '#f59e0b',
        components: ['payment-checkout', 'token-refresh', 'admin-panel', 'monaco-editor'],
        topics: ['Payment Integration', 'Webhooks', 'Role-Based Access', 'DB Optimization'],
    },
    {
        id: 'production',
        title: 'Production',
        subtitle: 'Ship It',
        color: '#ef4444',
        components: ['error-handler', 'rate-limiter', 'audit-log', 'cors-config'],
        topics: ['Security Hardening', 'Performance', 'Caching', 'Monitoring'],
    },
    {
        id: 'devops',
        title: 'DevOps',
        subtitle: 'Infrastructure',
        color: '#8b5cf6',
        components: ['docker-setup'],
        topics: ['Docker', 'CI/CD', 'Cloud Deployment', 'Logging'],
    },
];

export default CODE_SECTIONS;
