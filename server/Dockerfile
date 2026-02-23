# ============================================
# server/Dockerfile — Express API Container
# ============================================
# Multi-stage build for smaller image size
# Build: docker build -t nexuscore-api ./server
# Run:   docker run -p 5000:5000 nexuscore-api
# ============================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --only=production && \
    npm cache clean --force

# Stage 2: Production
FROM node:20-alpine AS runner
WORKDIR /app

# Security: Don't run as root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 expressuser

# Copy production dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Remove dev files
RUN rm -rf scripts/ .env .env.example

# Set ownership
RUN chown -R expressuser:nodejs /app

USER expressuser

# Environment
ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

CMD ["node", "server.js"]
