# ===========================================================
# NexusCore — Deployment & Hosting Guide
# ===========================================================

## 📋 Pre-Deployment Checklist

- [ ] Generate strong JWT secrets (see below)
- [ ] Set up MongoDB Atlas cluster
- [ ] Configure Stripe live keys (if using payments)
- [ ] Set CLIENT_URL to your actual frontend domain
- [ ] Review CORS config to match your domain
- [ ] Remove demo/seed data from production DB
- [ ] Set NODE_ENV=production

---

## 🔑 Generate Production Secrets

```bash
# Generate JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate JWT_REFRESH_SECRET (use a DIFFERENT value)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 🚀 Option 1: Render (Easiest — Free Tier)

### Backend (Express API)
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment**: Node
5. Add environment variables (from `.env.production.example`)
6. Deploy

### Frontend (Next.js)
1. Go to Render → New → Web Service
2. Connect same repo
3. Settings:
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. Add env: `NEXT_PUBLIC_API_URL=https://your-api.onrender.com/api`
5. Deploy

### Database
- Use [MongoDB Atlas](https://www.mongodb.com/atlas) (free 512MB cluster)
- Whitelist `0.0.0.0/0` in Atlas Network Access for Render

---

## 🚀 Option 2: Vercel (Frontend) + Render (Backend)

### Frontend on Vercel
1. Go to [vercel.com](https://vercel.com) → Import Project
2. Connect GitHub repo
3. Settings:
   - **Root Directory**: `client`
   - **Framework Preset**: Next.js (auto-detected)
4. Add env: `NEXT_PUBLIC_API_URL=https://your-api.onrender.com/api`
5. Deploy (auto-builds on push)

### Backend on Render
- Same as Option 1 backend steps above

---

## 🚀 Option 3: Railway (Full Stack)

1. Go to [railway.app](https://railway.app) → New Project
2. Add 3 services:
   - **MongoDB** → Add from template
   - **API Server** → Deploy from GitHub (`server/` root)
   - **Client** → Deploy from GitHub (`client/` root)
3. Set environment variables for each service
4. Railway auto-assigns URLs

---

## 🚀 Option 4: Docker (VPS / Cloud)

### Requirements
- VPS with Docker installed (DigitalOcean, AWS EC2, Linode)
- At least 1GB RAM

### Deploy
```bash
# Clone your repo on the VPS
git clone https://github.com/your-repo.git
cd learning

# Create production .env for the server
cp server/.env.production.example server/.env
# Edit server/.env with production values

# Build and start all services
docker-compose up -d --build

# Seed the database (optional)
docker-compose exec api node scripts/seed.js

# View logs
docker-compose logs -f
```

### With Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### SSL with Certbot
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 🗄️ MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free cluster (M0 — 512MB)
3. Create database user (username + password)
4. Network Access → Allow `0.0.0.0/0` (or your server IP)
5. Connect → Drivers → Copy connection string
6. Replace `<password>` in the connection string
7. Use this as your `MONGODB_URI`

---

## ⚡ Post-Deployment

```bash
# Seed production database
npm run seed  # (run from server directory)

# Test health endpoint
curl https://your-api-url.com/api/health

# Test code reveal
curl https://your-api-url.com/api/code-reveal
```

---

## 🔒 Security Checklist for Production

- [ ] JWT secrets are 64+ character random strings
- [ ] NODE_ENV=production (disables debug info in errors)
- [ ] MongoDB user has minimal permissions
- [ ] Stripe uses live keys (not test keys)
- [ ] CLIENT_URL matches your actual domain (CORS)
- [ ] Rate limiting is enabled
- [ ] .env files are in .gitignore (never committed)
- [ ] HTTPS is configured (SSL/TLS)

---

## 📊 Recommended Monitoring

| Tool | Purpose | Free Tier |
|------|---------|-----------|
| [UptimeRobot](https://uptimerobot.com) | Uptime monitoring | ✅ 50 monitors |
| [Sentry](https://sentry.io) | Error tracking | ✅ 5K events/mo |
| MongoDB Atlas | DB monitoring | ✅ Built-in |
| Render/Vercel | Deploy logs | ✅ Built-in |
