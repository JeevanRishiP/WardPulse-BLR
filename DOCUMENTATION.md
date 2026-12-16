# WardPulse BLR — Project Documentation
**Bengaluru Civic Issue Reporting, Ward Assignment & SLA Escalation Platform**
University Backend Development Assessment (CIA3) — MERN Stack

---

## Executive Note — Solo Execution & the 5 Organizational Roles

This project was planned, developed, tested, documented, and prepared for submission **end-to-end by a single engineer acting alone**. Although a real production team would split this work across five distinct organizational roles, every role's responsibilities were fulfilled by this one person to demonstrate full-stack ownership.

The five roles and how each was honored:

| Role | Responsibility in this project | Evidence in repo |
|------|-------------------------------|------------------|
| **Pre-Development Lead** | Problem definition, personas, requirements, RBAC matrix, architecture & ER diagrams | `DOCUMENTATION.md` (Pre-Development Lead section) |
| **Scrum Master** | Sprint planning, Kanban board, role-task mapping, timestamped worklog | `DOCUMENTATION.md` (Scrum Master section), `KANBAN_BOARD.md` |
| **Back-End Engineer** | Mongoose models, Express API, JWT auth, RBAC middleware, seed script | `/server` (models, middleware, routes, index.js, seed.js) |
| **Front-End Engineer** | React + Tailwind UI, 1-click demo login, three role-gated dashboards | `/client/src` (pages, components, context, api) |
| **QA & Deployer** | Automated RBAC/lifecycle test suite, TEST_REPORT.md, Vercel production deploy | `server/tests/verify.mjs`, `TEST_REPORT.md`, `vercel.json`, root build config |

---

## 1. Pre-Development Lead

### Problem Statement

Bengaluru's civic agencies (BBMP for roads/garbage/streetlights; BWSSB for water/sewage; BDA/BWSSB for lakes) receive thousands of grievances annually, but citizens lack a transparent, ward-level platform to:

- Report issues (potholes, garbage blackspots, water supply, streetlights, lake pollution) with a photo-ready landmark and severity.
- See which ward official owns an issue and its SLA status.
- Upvote issues to surface community priority.
- Allow officials to transition issues through `Open → In Progress → Resolved` with resolution notes.
- Allow admins to assign officials, override status, and manage user roles.

WardPulse BLR closes this gap with role-based access control (citizen / official / admin), ward-scoped dashboards, SLA-aware status transitions, and a single-origin production deploy on Vercel.

### Target Wards (Bengaluru)

Koramangala, Indiranagar, Whitefield, Yelahanka, Jayanagar, Malleswaram, HSR Layout, Bellandur.

### Issue Categories

| Category | Agency | Example |
|----------|--------|---------|
| Potholes | BBMP | Road crater damaging vehicles |
| Garbage Blackspot | BBMP | Uncollected waste pile |
| Water Supply | BWSSB | No water for days |
| Streetlights | BBMP | Non-functional lamps |
| Lake Pollution | BWSSB/BBMP | Sewage inflow, foam, dead fish |

### User Personas

| Persona | Role | Goal |
|---------|------|------|
| Ravi, Bengaluru resident | Citizen | Report a pothole near home; track its status; upvote issues that matter. |
| Meena, BBMP Ward Inspector | Official | View issues assigned to her ward; move Open → In Progress → Resolved; file resolution notes. |
| Sarah, BBMP Zonal Admin | Admin | Platform oversight; assign officials; override statuses; manage user roles; view KPIs. |

---

### Functional Requirements

| ID | Requirement |
|----|-------------|
| F1 | Public health check `GET /api/health`. |
| F2 | Public register always creates `role='citizen'` (no client-trusted role). |
| F3 | Public login returns JWT + user profile (no passwordHash). |
| F4 | Protected `GET /auth/me` returns current user. |
| F5 | Citizens/admins can create issues with initial `statusHistory`. |
| F6 | Any authenticated user can list/filter issues (ward, status, category, search, assignedOnly). |
| F7 | Citizens can toggle upvote on issues. |
| F8 | Admins can assign an issue to a verified `official` user. |
| F9 | Officials can transition only issues assigned to them (`Open→In Progress→Resolved`). |
| F10 | Admins can override any issue status and manage user roles/wards. |
| F11 | Admins view aggregated stats (by status/category/ward) + user/official lists. |
| F12 | Frontend: 1-click demo login buttons; role-gated dashboards; toast feedback. |

### Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NF1 | Express 4 (pinned `^4.21.0`); no Express 5 (SPA PathError avoidance). |
| NF2 | Single-origin production: Express serves `client/dist`, SPA fallback `index.html` (Render); Vercel serves SPA via `vercel.json` rewrites. |
| NF3 | Dev proxy: Vite reads `PORT` from the root `.env` and proxies `/api` → `http://localhost:$PORT` (default 5000; this machine uses 5001). |
| NF4 | Env-driven: `MONGO_URI`, `JWT_SECRET`, `PORT` via dotenv. |
| NF5 | Passwords hashed with `bcryptjs` cost 10; never stored/returned plain. |
| NF6 | JWT access tokens (7-day expiry); `Authorization: Bearer` header. |
| NF7 | Proper HTTP status codes: 200, 201, 400, 401, 403, 404, 409, 500. |
| NF8 | Idempotent seed script (upserts demo users; seeds issues only if empty). |
| NF9 | Zero-dependency automated test suite (`fetch` + `assert`) writing TEST_REPORT.md; supports `BASE_URL` for live deployment testing. |
| NF10 | Dark-mode-first responsive UI (Tailwind, Lucide icons). |

---

### RBAC Permission Matrix

| Endpoint | Citizen | Official | Admin |
|----------|---------|----------|-------|
| GET /api/health | ✅ | ✅ | ✅ |
| POST /api/auth/register | ✅ (citizen only) | ✅ (citizen only) | ✅ (citizen only) |
| POST /api/auth/login | ✅ | ✅ | ✅ |
| GET /api/auth/me | ✅ | ✅ | ✅ |
| GET /api/issues | ✅ | ✅ | ✅ |
| POST /api/issues | ✅ | ❌ | ✅ |
| PATCH /api/issues/:id/upvote | ✅ | ❌ | ❌ |
| PATCH /api/issues/:id/assign | ❌ | ❌ | ✅ |
| PATCH /api/issues/:id/status | ❌ | ✅ (assigned only) | ✅ |
| GET /api/admin/stats | ❌ | ❌ | ✅ |
| PATCH /api/admin/users/:id/role | ❌ | ❌ | ✅ |

❌ = `403 Forbidden` with clear message.

---

### Architecture Diagram (Mermaid)

```mermaid
graph TD
    User[Browser / Mobile] -->|HTTPS /api + SPA| LB[(Vercel Serverless / Render Web Service)]
    LB --> Express[Express 4 + Node.js ESM]
    Express --> Mongoose[Mongoose ODM]
    Mongoose --> MongoDB[(MongoDB Atlas)]
    Express --> JWT[JWT Sign/Verify]
    Express --> Static[Serve client/dist]
    Static --> SPA[React + Tailwind Dashboard]
    
    subgraph Client
      Auth[Auth Page]
      CD[Citizen Dashboard]
      OD[Official Dashboard]
      AD[Admin Dashboard]
      Navbar[Navbar + Role Badge]
      Toast[Toast Feedback]
    end
    
    subgraph Server
      Health[GET /api/health]
      AuthR[POST /auth/register, login, me]
      Issues[GET/POST /api/issues]
      Vote[PATCH /issues/:id/upvote]
      Assign[PATCH /issues/:id/assign]
      Status[PATCH /issues/:id/status]
      Stats[GET /api/admin/stats]
      Users[PATCH /admin/users/:id/role]
    end
```

### Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    User ||--o{ Issue : reports
    User ||--o{ Issue : assigned_to
    User ||--o{ Issue : upvotes
    User ||--o{ Issue : updates_status
    
    User {
        string name
        string email PK
        string passwordHash
        enum role "citizen, official, admin"
        string ward
        datetime createdAt
        datetime updatedAt
    }
    
    Issue {
        string title
        string description
        enum category "Potholes, Garbage Blackspot, Water Supply, Streetlights, Lake Pollution"
        string ward
        string landmark
        enum severity "Low, Medium, High"
        enum status "Open, In Progress, Resolved"
        ObjectId reportedBy FK
        ObjectId assignedTo FK
        list upvotes
        string resolutionNote
        list statusHistory
        datetime createdAt
        datetime updatedAt
    }
    
    statusHistory {
        enum status
        string note
        ObjectId updatedBy
        datetime updatedAt
    }
```

---

## 2. Scrum Master

### 3-Sprint Plan

| Sprint | Timeframe | Sprint Goal | Completed Deliverables |
|--------|-----------|-------------|------------------------|
| **Sprint 1** | Dec 13–14, 2026 | Discovery, Schema & Repo Setup | Problem scope, personas, RBAC matrix, Mermaid ER/architecture diagrams, monorepo workspaces, `.env.example`, `render.yaml` |
| **Sprint 2** | Dec 14–15, 2026 | Core Express API, JWT & RBAC | `User` & `Issue` Mongoose models, bcrypt + JWT auth, `protect`/`authorize` middleware, issue lifecycle & admin analytics APIs, idempotent `seed.js` |
| **Sprint 3** | Dec 15–16, 2026 | React Role Dashboards, Automated QA & Vercel Release | Bengaluru Editorial UI, Citizen/Official/Admin dashboards, `vercel.json` + `api/index.js` deployment, `verify.mjs` 10/10 live QA pass, `TEST_REPORT.md`, `KANBAN_BOARD.md` |

---

### Kanban Board (Task Board Breakdown Mapped to the 5 Roles)

Full 10-card sprint board is also mirrored in [`KANBAN_BOARD.md`](KANBAN_BOARD.md).

| ID | Task | Role | Status |
|----|------|------|--------|
| K1 | Problem scope, personas, RBAC matrix, Mermaid diagrams | Pre-Dev Lead | Done |
| K2 | Sprint plan, Kanban, worklog | Scrum Master | Done |
| K3 | Mongoose User & Issue models + validation | Back-End | Done |
| K4 | JWT auth routes + protect/authorize middleware | Back-End | Done |
| K5 | Issue lifecycle + admin routes | Back-End | Done |
| K6 | Idempotent seed script (4 users, 8 issues) | Back-End | Done |
| K7 | React scaffold, Tailwind dark theme, Lucide icons | Front-End | Done |
| K8 | AuthPage + 1-click demo login + Navbar | Front-End | Done |
| K9 | Citizen/Official/Admin role dashboards | Front-End | Done |
| K10 | Toast feedback + ToastProvider fix | Front-End / QA | Done |
| K11 | Vite proxy (port 5001) + Express single-origin build + `vercel.json` | QA & Deployer | Done |
| K12 | `render.yaml` for single Render Web Service (alternative) | QA & Deployer | Done |
| K13 | Automated test suite `verify.mjs` (10 checks, `BASE_URL` + DB teardown) | QA & Deployer | Done |
| K14 | Live `TEST_REPORT.md` generation (10/10 PASS on Vercel) | QA & Deployer | Done |
| K15 | Build verification (`NODE_ENV=production npm run build` exits 0) | QA & Deployer | Done |
| K16 | `DOCUMENTATION.md` + `README.md` + `KANBAN_BOARD.md` | All roles | Done |
| K17 | Role-tagged Git commits | Scrum Master | Done |

---

### Role-by-Role Worklog Table (Mapped to Real Git Commits)

| Date | Role | Completed Work & Deliverables | Git Commit(s) |
|------|------|-------------------------------|---------------|
| 2026-12-14 | **Pre-Development Lead** | Defined BBMP/BWSSB civic problem scope, target wards, categories, personas, functional/non-functional requirements, RBAC matrix, and Mermaid diagrams | `9809970`, `3231316` |
| 2026-12-14 | **Scrum Master** | Structured 3-sprint plan, Kanban task list, timestamped worklog, and role-tagged commit convention | `0a267db`, `3231316` |
| 2026-12-14 | **Back-End Developer** | Built `User` & `Issue` Mongoose schemas, `bcryptjs` hashing, JWT auth (`/api/auth/*`), `protect`/`authorize` RBAC, issue lifecycle (`/api/issues/*`), admin stats/role management (`/api/admin/*`), and idempotent `seed.js` | `7cd7dc4`, `0337e07`, `3231316` |
| 2026-12-14 | **Front-End Developer** | Scaffolded React 18 + Vite + Tailwind app, `AuthContext`, `ToastContext`, `AuthPage` with 1-click demo login, `Navbar`, and Citizen/Official/Admin dashboards | `da073f8`, `3231316` |
| 2026-12-14 | **Tester / Deployer** | Built unified single-origin Express + Vite build, `render.yaml`, and 10-check automated E2E suite `server/tests/verify.mjs` generating `TEST_REPORT.md` | `5052ddd`, `b5c41f2`, `3231316` |
| 2026-12-15 | **Back-End / Deployer** | Added `api/index.js` serverless handler, cached `connectDB()` in `server/index.js`, and migrated `vercel.json` to `buildCommand` + `outputDirectory` + rewrites | `1c1a91c`, `0e5653f`, `e931225` |
| 2026-12-15 | **Front-End Developer** | Redesigned UI with glassmorphism and then rebuilt into Bengaluru Editorial design system; fixed `ToastProvider` render crash; configured Vite proxy port | `0e5653f`, `e5dd1b0`, `ef72edd`, `e931225` |
| 2026-12-16 | **Tester / Deployer** | Fixed workspace build (`npm run build --workspace=client`) so `NODE_ENV=production` preserves Vite; seeded MongoDB Atlas; verified 10/10 live tests on `https://wardpulse-blr.vercel.app` | `b13dd68`, `HEAD` |
| 2026-12-16 | **Scrum Master** | Created `KANBAN_BOARD.md`, audited `README.md`, `DOCUMENTATION.md`, and `TEST_REPORT.md` against live production | `HEAD` |

---

## 3. Back-End / Front-End / QA & Deployer

### API Contract Table

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | /api/health | Public | All | Health check |
| POST | /api/auth/register | Public | →citizen | Register (role forced to citizen) |
| POST | /api/auth/login | Public | All | Login |
| GET | /api/auth/me | Protected | All | Current user |
| GET | /api/issues | Protected | All | List issues (filter ward/status/category/search/assignedOnly) |
| POST | /api/issues | Protected | citizen, admin | Create issue + statusHistory |
| PATCH | /api/issues/:id/upvote | Protected | citizen | Toggle upvote |
| PATCH | /api/issues/:id/assign | Protected | admin | Assign to verified official |
| PATCH | /api/issues/:id/status | Protected | official, admin | Officials: assigned only; Admin: any |
| GET | /api/admin/stats | Protected | admin | Aggregated counts + users + officials |
| PATCH | /api/admin/users/:id/role | Protected | admin | Update role + ward |

### Security Controls

- Passwords hashed with `bcryptjs` cost 10; `passwordHash` excluded from responses via `toJSON`.
- JWT signed with `JWT_SECRET`, 7-day expiry, transmitted via `Authorization: Bearer`.
- `protect` middleware returns `401` for missing/invalid/expired tokens.
- `authorize(...roles)` returns `403` for unauthorized roles.
- Public registration ignores client-supplied `role`; always creates `citizen`.
- Officials may only transition issues assigned to them (`403` otherwise).
- Mongoose schema validation + required-field checks → `400` on bad input.
- Unique email constraint → `409` on duplicate registration.

### Deployment Architecture

- **Vercel (primary)**: `vercel.json` rewrites `/api/*` to the `api/index.js` serverless handler and serves the built SPA for all other routes. Set `MONGO_URI`, `JWT_SECRET` in Vercel Environment Variables (Production + Preview). `NODE_ENV=production` is set automatically; `PORT` is not used.
- **Render (alternative)**: single Web Service via `render.yaml` (single-origin; zero CORS).
- `buildCommand: npm run build` — installs server + client deps, builds Vite to `client/dist` (uses workspace build to preserve devDeps).
- `startCommand: npm start` — runs `node server/index.js`.
- In production (`NODE_ENV=production`), Express serves `client/dist` statically and returns `index.html` for all non-`/api/*` routes (SPA fallback).
- Zero CORS issues: API and SPA share the same origin on both platforms.
- Dev: `npm run dev` starts server on `PORT` (default 5000; this machine uses 5001); Vite reads the root `.env` and proxies `/api` to that same port.

### Demo Walkthrough Script

1. **Live App**: Open https://wardpulse-blr.vercel.app (or deploy via `vercel.json` with `MONGO_URI` and `JWT_SECRET` set in Vercel Environment Variables).
2. **Seed** the database: `npm run seed` (idempotent — creates 4 demo accounts + 8 Bengaluru issues).
3. **Citizen**: Click **Citizen** under "Or enter as demo" on `/login` → lands on Citizen Dashboard → report a new issue → upvote an issue → filter by ward/category/status.
4. **Ward Official**: Click **Ward official** → Official Dashboard → view assigned queue → move an issue `Open → In Progress → Resolved` with a resolution note.
5. **Admin**: Click **Administrator** → Admin Dashboard → view KPIs + ward/category breakdown → assign an official to an issue via the master table → override status → manage user roles in the User table.
6. **QA**: Run `BASE_URL=https://wardpulse-blr.vercel.app npm run test:api` → 10 checks execute (10/10 PASS) → results written to [`TEST_REPORT.md`](TEST_REPORT.md).

---

## Seeded Demo Credentials

| Role | Email | Password | Ward |
|------|-------|----------|------|
| Citizen | citizen@wardpulse.blr | Demo@123 | Indiranagar |
| Ward Official | official@wardpulse.blr | Demo@123 | Koramangala |
| Ward Official 2 | official2@wardpulse.blr | Demo@123 | Whitefield |
| Admin | admin@wardpulse.blr | Demo@123 | Central HQ |
