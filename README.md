# WardPulse BLR

**Bengaluru Civic Issue Reporting, Ward Assignment & SLA Escalation Platform**

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for a university Backend Development assessment (CIA3). Addresses real BBMP/BWSSB civic problems — potholes, garbage blackspots, water supply, streetlights, and lake pollution — across Bengaluru wards (Koramangala, Indiranagar, Whitefield, Yelahanka, Jayanagar, Malleswaram, HSR Layout, Bellandur) with role-based access control (Citizen / Ward Official / Admin).

## Live Demo

**Vercel:** https://wardpulse-bengaluru.vercel.app  
**Render:** [PASTE_RENDER_URL_HERE]

The same Express + React build ships as a single origin. On Vercel, `/api/*` runs as a serverless function and every other route serves the Vite SPA; on Render, Express serves `client/dist` directly. Both paths use the same MongoDB database and JWT secret.

## Seeded Demo Credentials

Run `npm run seed` to populate the database, then log in with one-click demo buttons or manually:

| Role | Email | Password | Ward |
|------|-------|----------|------|
| Citizen | citizen@wardpulse.blr | Demo@123 | Indiranagar |
| Ward Official | official@wardpulse.blr | Demo@123 | Koramangala |
| Ward Official 2 | official2@wardpulse.blr | Demo@123 | Whitefield |
| Admin | admin@wardpulse.blr | Demo@123 | Central HQ |

All demo accounts share password `Demo@123`.

## Tech Stack

- **Server**: Node.js ESM, Express 4 (`^4.21.0`), Mongoose, bcryptjs (cost 10), jsonwebtoken, dotenv
- **Client**: Vite, React 18, Tailwind CSS, React Router DOM, Lucide icons
- **Deploy**: Vercel (serverless API + static SPA) or Render (single Node Web Service, `render.yaml`)

## Repository Layout

```
.
├── package.json              # Root scripts + workspaces
├── .env.example              # Environment variable template
├── .env                      # Local env (create from .env.example; gitignored)
├── .gitignore                # Ignores node_modules, .env, client/dist
├── vercel.json               # Serverless API rewrite + SPA fallback
├── api/
│   └── index.js              # Vercel handler → Express app
├── render.yaml               # Render single Web Service config
├── DOCUMENTATION.md          # Full submission documentation (5 roles)
├── TEST_REPORT.md            # Auto-generated test results (committed after a run)
├── server/
│   ├── index.js              # Express entry, health, routes, SPA fallback
│   ├── seed.js               # Idempotent seed script
│   ├── models/
│   │   ├── User.js
│   │   └── Issue.js
│   ├── middleware/
│   │   └── auth.js           # protect + authorize RBAC
│   ├── routes/
│   │   ├── auth.js
│   │   ├── issues.js
│   │   └── admin.js
│   └── tests/
│       └── verify.mjs        # Zero-dependency RBAC + lifecycle tests
└── client/
    ├── index.html
    ├── vite.config.js        # /api proxy → http://localhost:$PORT (root .env, default 5000)
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── components/       # Navbar, ProtectedRoute, Toast, Badges, IssueCard
        ├── context/          # AuthContext, ToastContext
        └── pages/            # AuthPage, CitizenDashboard, OfficialDashboard, AdminDashboard
```

## Local Setup

### 1. Install dependencies

```bash
# From the repo root
npm install            # installs server + client (workspaces)
# or install each side separately:
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and add your MONGO_URI (MongoDB Atlas or local), JWT_SECRET, PORT
```

`MONGO_URI` — your MongoDB connection string (required for seed/tests).  
`JWT_SECRET` — any random string (change in production).  
`PORT` — defaults to `5000`.

### 3. Seed the database

```bash
npm run seed
```

Creates 4 demo accounts and 8 Bengaluru civic issues (idempotent — safe to re-run).

### 4. Run the app

**Development** (Express on the `PORT` from `.env`, Vite dev proxying `/api`):

```bash
npm run dev
```

Then open `http://localhost:5173`. The Vite dev server reads `PORT` from the root `.env` and proxies `/api` to that Express server.

**Production-style single origin** (Express serves `client/dist`):

```bash
npm run build
npm start
# open http://localhost:5000 (or your configured PORT)
```

## Deploy on Vercel

The repo includes `vercel.json` and `api/index.js`, so Vercel builds the client and serves the Express API as a serverless function:

1. Import `JeevanRishiP/WardPulse-BLR` into Vercel (Framework: **Vite**, root directory: repo root).
2. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`. (`PORT` is not used on Vercel.)
3. Deploy. Build command `npm run build` and output directory `client/dist` are already configured.
4. Alias the production deployment to `wardpulse-bengaluru.vercel.app`.

If the alias returns `DEPLOYMENT_NOT_FOUND`, the Vercel project or alias no longer exists — re-import the repo and redeploy with the environment variables above.

## Root Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `npm run dev` | `node server/index.js` | Start Express dev server |
| `npm run build` | `cd client && npm install && npm run build` | Build Vite → `client/dist` |
| `npm start` | `node server/index.js` | Start production server |
| `npm run seed` | `node server/seed.js` | Seed demo users + issues |
| `npm test:api` | `node server/tests/verify.mjs` | Run RBAC + lifecycle test suite |

## Test Commands

```bash
# Requires a valid MONGO_URI in .env
npm run seed
npm run test:api   # starts its own server on $PORT; keep that port free
```

If your dev server is already using `PORT`, run the suite on a free port:

```bash
PORT=5055 npm run test:api
```

`npm run test:api` starts/stops its own server instance, runs 10 end-to-end checks (health, 401/403 RBAC, registration privilege-escalation block, login, full civic lifecycle create→upvote→assign→resolve, admin stats, cleanup), prints a summary, and writes `TEST_REPORT.md`.

## Architecture Summary

- **Single-origin production**: Express serves `client/dist` as static files and returns `client/dist/index.html` for every non-`/api/*` route → one Render Web Service, zero CORS. On Vercel, the same app runs through a cached-connection serverless handler.
- **Dev proxy**: Vite proxies `/api` → `http://localhost:$PORT` using the root `.env`.
- **Auth**: JWT access tokens (7-day expiry) via `Authorization: Bearer`; passwords hashed with bcryptjs cost 10.
- **RBAC**: `protect` (401) + `authorize(...roles)` (403); public registration forces `role='citizen'`; officials can only transition assigned issues.

## More Details

See [`DOCUMENTATION.md`](DOCUMENTATION.md) for the full submission documentation covering the 5 organizational roles (Pre-Development Lead, Scrum Master, Back-End, Front-End, QA & Deployer), sprint plan, Kanban board, worklog, API contract, security controls, deployment architecture, and demo walkthrough.
