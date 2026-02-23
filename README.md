# NexusCore — Full-Stack Interactive Learning Platform

> A real, deployable full-stack web app that teaches how it was built. Click any section to see the exact source code behind it.

![Node](https://img.shields.io/badge/Node.js-20+-green?logo=node.js)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Express](https://img.shields.io/badge/Express-5-lightgrey?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-7-green?logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)

## ⭐ What Makes This Special

Toggle **Dev Mode** in the navbar → click any UI section → see:

- 🖥️ **Frontend code** — The exact React component
- ⚙️ **Backend code** — Express controller + route
- 🗄️ **Database schema** — Mongoose model
- 🔀 **Data flow** — Full request lifecycle visualization
- ⚠️ **Common mistakes** — What NOT to do (and why)
- ✅ **Best practices** — Production-grade patterns

## 🏗️ Architecture

```
client/          → Next.js 15 (App Router)
├── src/app/     → Pages (login, register, dashboard, admin, payments, api-docs)
├── src/components/ → Reusable UI (Navbar, CodeRevealPanel, MonacoEditor)
└── src/lib/     → State (Zustand), API client (Axios), Code Registry

server/          → Express 5 + MongoDB
├── controllers/ → Auth, Users, Articles, Payments, CodeReveal
├── middleware/  → JWT Auth, RBAC, Rate Limiting, Validation, Error Handler
├── models/      → User, Article, Order, AuditLog
├── routes/      → RESTful API endpoints
└── config/      → Environment, Database, CORS
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB (local or [Atlas](https://mongodb.com/atlas))

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/nexuscore.git
cd nexuscore

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment
```bash
# Server env
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secrets

# Generate JWT secrets:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Seed Database
```bash
cd server && npm run seed
```

### 4. Run
```bash
# Terminal 1 — API Server
cd server && npm run dev

# Terminal 2 — Next.js Client
cd client && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nexuscore.dev | Admin123! |
| Moderator | jane@nexuscore.dev | Jane1234! |
| User | bob@nexuscore.dev | Bob12345! |

## 📚 Learning Modules

| Level | Topics | Components |
|-------|--------|------------|
| **Beginner** | React, Routing, Auth | Login, Register, Navbar |
| **Intermediate** | State, API, CRUD | Dashboard, Articles, Zustand, Axios |
| **Advanced** | Payments, RBAC, Editors | Stripe, Token Refresh, Admin, Monaco |
| **Production** | Security, Monitoring | Error Handler, Rate Limiter, CORS, Audit |
| **DevOps** | Containers, CI/CD | Docker, Compose |

## 🐳 Docker

```bash
docker-compose up -d --build
```

## 📝 API Endpoints

| Group | Endpoints |
|-------|-----------|
| Auth | POST /register, /login, /refresh, /logout, GET /me |
| Articles | GET /, /:slug, POST /, PUT /:id, DELETE /:id |
| Users | GET /, /:id, PUT /:id, DELETE /:id (admin) |
| Payments | POST /create-session, /webhook, GET /orders |
| Code Reveal | GET /, /registry, /:componentId |

## 📄 License

MIT
