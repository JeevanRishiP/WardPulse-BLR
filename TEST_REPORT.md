# TEST_REPORT.md

- **Generated:** 2026-12-16T02:46:30.996Z
- **Service:** WardPulse BLR
- **Target URL:** https://wardpulse-blr.vercel.app

## Summary
- **Passed:** 10
- **Failed:** 0
- **Total:** 10
- **Overall:** ALL TESTS PASSED

## Results Table

| Test ID | Test Case | Endpoint | Expected | Actual | Status | Time |
|---------|-----------|----------|----------|--------|--------|------|
| T01 | Health check returns 200 | `GET /api/health` | 200 | 200 | PASS | 2026-12-16T02:46:14.777Z |
| T02 | Unauthenticated GET /api/issues blocked | `GET /api/issues` | 401 | 401 | PASS | 2026-12-16T02:46:15.081Z |
| T03 | Registration forces role=citizen when role=admin injected | `POST /api/auth/register` | 201 (role=citizen) | 201 (role=citizen) | PASS | 2026-12-16T02:46:16.003Z |
| T04 | Login succeeds for Citizen, Official, and Admin | `POST /api/auth/login` | 200 x 3 | 200, 200, 200 | PASS | 2026-12-16T02:46:17.950Z |
| T05 | Citizen blocked from GET /api/admin/stats | `GET /api/admin/stats` | 403 | 403 | PASS | 2026-12-16T02:46:18.563Z |
| T06 | Citizen blocked from PATCH /api/issues/:id/assign | `PATCH /api/issues/:id/assign` | 403 | 403 | PASS | 2026-12-16T02:46:20.406Z |
| T07 | Official blocked from PATCH /api/issues/:id/assign | `PATCH /api/issues/:id/assign` | 403 | 403 | PASS | 2026-12-16T02:46:21.024Z |
| T08 | Full civic lifecycle: create -> upvote -> assign -> In Progress -> Resolved | `POST /api/issues, PATCH upvote/assign/status` | 201, 200, 200, 200, 200 | 201, 200, 200, 200, 200 | PASS | 2026-12-16T02:46:27.373Z |
| T09 | Admin analytics returns ward/category/status breakdown | `GET /api/admin/stats` | 200 | 200 | PASS | 2026-12-16T02:46:29.523Z |
| T10 | Cleanup removes temporary test user and test issue | `MongoDB cleanup` | Deleted | issues=-1, users=-1 | PASS | 2026-12-16T02:46:30.996Z |

## Demo Credentials (seeded)
| Role | Email | Password |
|------|-------|----------|
| Citizen | citizen@wardpulse.blr | Demo@123 |
| Ward Official | official@wardpulse.blr | Demo@123 |
| Ward Official 2 | official2@wardpulse.blr | Demo@123 |
| Admin | admin@wardpulse.blr | Demo@123 |
