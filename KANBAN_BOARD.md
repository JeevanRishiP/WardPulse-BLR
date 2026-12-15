# WardPulse BLR — CIA3 Sprint Board

**Project Title:** `WardPulse BLR — CIA3 Sprint Board`  
**Repository:** https://github.com/JeevanRishiP/WardPulse-BLR  
**Live App:** https://wardpulse-blr.vercel.app  
**Status Note:** `gh` CLI token on this machine lacks `project` / `read:project` OAuth scopes, so this file mirrors the 10 sprint cards in Markdown. Paste these 10 cards into a public GitHub Project board at https://github.com/JeevanRishiP/WardPulse-BLR/projects.

---

## Kanban Table (10 Role-Tagged Cards Across 3 Sprints)

| Sprint | Task ID | Role | Task Title | Status | Linked Commit |
|--------|---------|------|------------|--------|---------------|
| Sprint 1 | S1-01 | `[Pre-Dev]` | Define Bengaluru civic problem scope, personas, RBAC matrix, ER & architecture diagrams | Done | `9809970` |
| Sprint 1 | S1-02 | `[Scrum]` | Initialize monorepo workspaces, 3-sprint plan, Kanban breakdown & role worklog | Done | `0a267db` |
| Sprint 1 | S1-03 | `[Backend]` | Implement Mongoose `User`/`Issue` schemas, JWT auth & `protect`/`authorize` RBAC | Done | `7cd7dc4` |
| Sprint 2 | S2-01 | `[Backend]` | Build issue lifecycle routes (create/list/upvote/assign/status), admin stats & idempotent seed | Done | `0337e07` |
| Sprint 2 | S2-02 | `[Frontend]` | Scaffold Vite/React UI with 1-click demo login and Citizen/Official/Admin dashboards | Done | `da073f8` |
| Sprint 2 | S2-03 | `[QA]` | Build zero-dependency E2E RBAC & lifecycle test suite (`verify.mjs`) and `TEST_REPORT.md` | Done | `b5c41f2` |
| Sprint 3 | S3-01 | `[Frontend]` | Redesign UI as Bengaluru Editorial system and fix `ToastProvider` render crash | Done | `ef72edd` |
| Sprint 3 | S3-02 | `[Deploy]` | Configure Vercel (`vercel.json`, `api/index.js`, cached `connectDB`, workspace build) | Done | `b13dd68` |
| Sprint 3 | S3-03 | `[QA]` | Seed MongoDB Atlas & run 10-check E2E test suite against live production (10/10 PASS) | Done | `HEAD` |
| Sprint 3 | S3-04 | `[Scrum]` | Audit & finalize `README.md`, `DOCUMENTATION.md`, `TEST_REPORT.md`, and `KANBAN_BOARD.md` | Done | `HEAD` |

---

## GitHub Project Board Setup Steps

1. Open https://github.com/JeevanRishiP/WardPulse-BLR/projects and click **New project** → **Board**.
2. Name the board **`WardPulse BLR — CIA3 Sprint Board`** and link it to `JeevanRishiP/WardPulse-BLR`.
3. Create columns for **Sprint 1**, **Sprint 2**, and **Sprint 3** (or **To Do / In Progress / Done**).
4. Add the 10 cards from the table above and mark all 10 as **Done**.
5. Set the project visibility to **Public** in Project Settings so evaluators can view it.
