# WardPulse BLR

**Bengaluru Civic Issue Reporting, Ward Assignment & SLA Escalation Platform**

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for a university Backend Development assessment (CIA3). Addresses real BBMP/BWSSB civic problems — potholes, garbage blackspots, water supply, streetlights, and lake pollution — across Bengaluru wards (Koramangala, Indiranagar, Whitefield, Yelahanka, Jayanagar, Malleswaram, HSR Layout, Bellandur) with role-based access control (Citizen / Ward Official / Admin).

## Live Demo

- **Live App:** https://wardpulse-blr.vercel.app
- **GitHub Repository:** https://github.com/JeevanRishiP/WardPulse-BLR
- **Documentation:** [DOCUMENTATION.md](DOCUMENTATION.md)
- **Test Report:** [TEST_REPORT.md](TEST_REPORT.md)
- **Task Board:** [KANBAN_BOARD.md](KANBAN_BOARD.md)

The Express API and React SPA ship as a single origin on **Vercel**: `vercel.json` builds `client/dist` (`npm run build`), serves static assets + SPA routes from `/`, and rewrites `/api/*` to the serverless Express handler in `api/index.js` backed by **MongoDB Atlas**.

## Seeded Demo Credentials

Run `npm run seed` to populate the database, then log in with one-click demo buttons or manually:

| Role | Email | Password | Ward | Key Permissions |
|------|-------|----------|------|-----------------|
| Citizen | `citizen@wardpulse.blr` | `Demo@123` | Indiranagar | Report issues, view/filter feed, toggle upvotes |
| Ward Official | `official@wardpulse.blr` | `Demo@123` | Koramangala | View assigned queue & ward feed, update assigned issue status (`Open → In Progress → Resolved`) |
| Ward Official 2 | `official2@wardpulse.blr` | `Demo@123` | Whitefield | View assigned queue & ward feed, update assigned issue status (`Open → In Progress → Resolved`) |
| Admin | `admin@wardpulse.blr` | `Demo@123` | Central HQ | View platform KPIs & analytics, assign issues to officials, override status, manage user roles & wards |

All demo accounts share password `Demo@123`.

## Tech Stack

- **Server**: Node.js ESM (`>=20.0.0`), Express 4 (`^4.21.0`), Mongoose (`^8.8.0`), bcryptjs (cost 10), jsonwebtoken, dotenv
- **Client**: Vite 5, React 18, Tailwind CSS 3, React Router DOM 6, Lucide icons
- **Database**: MongoDB Atlas
- **Deploy**: Vercel (`vercel.json` + `api/index.js` serverless Express + Vite static SPA); `render.yaml` retained as single-service alternative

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
├── KANBAN_BOARD.md           # 10-card sprint board mirror across 3 sprints
├── TEST_REPORT.md            # Auto-generated test results (10/10 PASS)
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

1. Import `JeevanRishiP/WardPulse-BLR` into Vercel (Framework Preset: **Other**, Root Directory: `.`).
2. Add environment variables: `MONGO_URI`, `JWT_SECRET`. (`NODE_ENV=production` is set automatically by Vercel; `PORT` is not used on Vercel.)
3. Deploy. Build command `npm run build` and output directory `client/dist` are already configured in `vercel.json`.
4. The production URL is `https://wardpulse-blr.vercel.app`.

## Root Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `npm run dev` | `node server/index.js` | Start Express dev server (reads PORT from .env, default 5001) |
| `npm run build` | `npm run build --workspace=client` | Build Vite → `client/dist` (uses client workspace, keeps devDeps) |
| `npm start` | `node server/index.js` | Start production server |
| `npm run seed` | `node server/seed.js` | Seed demo users + issues (idempotent) |
| `npm run test:api` | `node server/tests/verify.mjs` | Run RBAC + lifecycle test suite (optionally set BASE_URL) |

## Test Commands

```bash
# Requires a valid MONGO_URI in .env
npm run seed

# Local test (starts own server on $PORT)
npm run test:api

# Or run against live production
BASE_URL=https://wardpulse-blr.vercel.app npm run test:api
```

If your dev server is already using `PORT`, run the local suite on a free port:

```bash
PORT=5055 npm run test:api
```

`npm run test:api` runs 10 end-to-end checks (health, 401/403 RBAC, registration privilege-escalation block, login, full civic lifecycle create→upvote→assign→resolve, admin stats, cleanup), prints a summary, and writes `TEST_REPORT.md`.

## Architecture Summary

- **Single-origin production**: Express serves `client/dist` as static files and returns `client/dist/index.html` for every non-`/api/*` route → one Render Web Service, zero CORS. On Vercel, the same app runs through a cached-connection serverless handler.
- **Dev proxy**: Vite proxies `/api` → `http://localhost:$PORT` using the root `.env`.
- **Auth**: JWT access tokens (7-day expiry) via `Authorization: Bearer`; passwords hashed with bcryptjs cost 10.
- **RBAC**: `protect` (401) + `authorize(...roles)` (403); public registration forces `role='citizen'`; officials can only transition assigned issues.

## More Details

See [`DOCUMENTATION.md`](DOCUMENTATION.md) for the full submission documentation covering the 5 organizational roles (Pre-Development Lead, Scrum Master, Back-End, Front-End, QA & Deployer), sprint plan, Kanban board, worklog, API contract, security controls, deployment architecture, and demo walkthrough.
