# TEST_REPORT.md

Generated: 2026-12-15T18:18:35.734Z
Service: WardPulse BLR
Base URL: http://localhost:5055

## Summary
- Passed: 10
- Failed: 0
- Total: 10
- Overall: ALL TESTS PASSED

## Results Table

| # | Test | Status | Detail | Time |
|---|------|--------|--------|------|
| 1 | Health check returns 200 | PASS |  | 2026-12-15T18:18:31.908Z |
| 2 | Unauthenticated GET /api/issues returns 401 | PASS |  | 2026-12-15T18:18:31.910Z |
| 3 | Registration forces role=citizen even when role=admin injected | PASS |  | 2026-12-15T18:18:32.559Z |
| 4 | Login works for Citizen, Official, and Admin | PASS |  | 2026-12-15T18:18:32.973Z |
| 5 | Citizen calling GET /api/admin/stats returns 403 | PASS |  | 2026-12-15T18:18:33.042Z |
| 6 | Citizen calling PATCH /api/issues/:id/assign returns 403 | PASS |  | 2026-12-15T18:18:33.405Z |
| 7 | Official calling PATCH /api/issues/:id/assign returns 403 | PASS |  | 2026-12-15T18:18:33.472Z |
| 8 | Full civic lifecycle: create -> upvote -> assign -> In Progress -> Resolved | PASS |  | 2026-12-15T18:18:35.114Z |
| 9 | Admin stats endpoint returns accurate counts | PASS |  | 2026-12-15T18:18:35.733Z |
| 10 | Cleanup: test-created user & issue flagged for removal | PASS | Unique identifiers created (no delete endpoint exists): test issue id=6b218479cf3ff9991c055ac6, test user email=test-escalation-1797358711903@wardpulse.blr | 2026-12-15T18:18:35.733Z |

## Demo Credentials (seeded)
| Role | Email | Password |
|------|-------|----------|
| Citizen | citizen@wardpulse.blr | Demo@123 |
| Ward Official | official@wardpulse.blr | Demo@123 |
| Ward Official 2 | official2@wardpulse.blr | Demo@123 |
| Admin | admin@wardpulse.blr | Demo@123 |
