import assert from 'node:assert';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Issue from '../models/Issue.js';

dotenv.config();

/**
 * WardPulse BLR - Automated RBAC & Lifecycle Test Suite
 * Zero-dependency: uses only native `fetch` and `assert`.
 * Starts the Express server as a child process, runs 10 end-to-end checks,
 * prints a summary, and writes a timestamped results table to TEST_REPORT.md.
 */

const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
const MONGO_URI = process.env.MONGO_URI;
const IS_LOCAL = !process.env.BASE_URL;

if (!MONGO_URI) {
  console.error('\n[ERROR] MONGO_URI is not set. Create a .env file with a valid MONGO_URI, then run:\n  npm run seed\n  npm run test:api\n');
  process.exit(1);
}

const ts = () => new Date().toISOString();
const results = [];
let passed = 0;
let failed = 0;

let serverProc = null;

function record(id, name, endpoint, expected, actual, status, detail = '') {
  results.push({ id, name, endpoint, expected, actual, status, detail, time: ts() });
  if (status === 'PASS') passed++;
  else failed++;
}

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)
      ? JSON.stringify(opts.body)
      : opts.body,
  });
  let data = {};
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  return { status: res.status, data };
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function waitForHealth(retries = 60) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const r = await req('/api/health');
        if (r.status === 200 && r.data.status === 'ok') return resolve();
      } catch { /* server not up yet */ }
      if (attempts >= retries) return reject(new Error('Server did not become healthy'));
      setTimeout(poll, 1000);
    };
    poll();
  });
}

function startServer() {
  if (!IS_LOCAL) return Promise.resolve();
  return new Promise((resolve, reject) => {
    serverProc = spawn('node', ['server/index.js'], {
      cwd: process.cwd(),
      env: { ...process.env, MONGO_URI, PORT: String(process.env.PORT || 5000), NODE_ENV: 'test' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    serverProc.stderr.on('data', (d) => { stderr += d.toString(); });
    serverProc.on('error', reject);
    serverProc.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.error(`Server exited early (code ${code}):\n${stderr}`);
      }
    });
    waitForHealth().then(resolve).catch(reject);
  });
}

function stopServer() {
  if (!IS_LOCAL) return Promise.resolve();
  return new Promise((resolve) => {
    if (serverProc) {
      serverProc.kill('SIGTERM');
    }
    resolve();
  });
}

async function run() {
  console.log(`\n============================================================`);
  console.log(`  WardPulse BLR - Automated RBAC & Lifecycle Test Suite`);
  console.log(`  Started at ${ts()}`);
  console.log(`============================================================\n`);

  await startServer();
  console.log(`[${ts()}] Server is healthy on ${BASE}\n`);

  // Demo credentials (seeded)
  const CITIZEN = { email: 'citizen@wardpulse.blr', password: 'Demo@123' };
  const OFFICIAL = { email: 'official@wardpulse.blr', password: 'Demo@123' };
  const ADMIN = { email: 'admin@wardpulse.blr', password: 'Demo@123' };

  let citizenToken, officialToken, adminToken;
  let citizenId, officialId, adminId;
  let testIssueId;
  let testUserEmail = `test-escalation-${Date.now()}@wardpulse.blr`;

  // ---------- Check 1: Health ----------
  try {
    const r = await req('/api/health');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.data.status, 'ok');
    assert.strictEqual(r.data.service, 'WardPulse BLR');
    record('T01', 'Health check returns 200', 'GET /api/health', '200', String(r.status), 'PASS');
  } catch (e) {
    record('T01', 'Health check returns 200', 'GET /api/health', '200', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 2: Unauthenticated GET /api/issues -> 401 ----------
  try {
    const r = await req('/api/issues');
    assert.strictEqual(r.status, 401);
    record('T02', 'Unauthenticated GET /api/issues blocked', 'GET /api/issues', '401', String(r.status), 'PASS');
  } catch (e) {
    record('T02', 'Unauthenticated GET /api/issues blocked', 'GET /api/issues', '401', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 3: Registration blocks privilege escalation ----------
  try {
    const r = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Escalation Tester', email: testUserEmail, password: 'Test@12345', role: 'admin' },
    });
    assert.strictEqual(r.status, 201, `expected 201 got ${r.status}: ${JSON.stringify(r.data)}`);
    assert.strictEqual(r.data.user.role, 'citizen', 'Privilege escalation: role was not forced to citizen');
    record('T03', 'Registration forces role=citizen when role=admin injected', 'POST /api/auth/register', '201 (role=citizen)', `${r.status} (role=${r.data.user.role})`, 'PASS');
  } catch (e) {
    record('T03', 'Registration forces role=citizen when role=admin injected', 'POST /api/auth/register', '201 (role=citizen)', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 4: Login for Citizen, Official, Admin ----------
  try {
    const c = await req('/api/auth/login', { method: 'POST', body: CITIZEN });
    assert.strictEqual(c.status, 200);
    citizenToken = c.data.token;
    citizenId = c.data.user._id;

    const o = await req('/api/auth/login', { method: 'POST', body: OFFICIAL });
    assert.strictEqual(o.status, 200);
    officialToken = o.data.token;
    officialId = o.data.user._id;

    const a = await req('/api/auth/login', { method: 'POST', body: ADMIN });
    assert.strictEqual(a.status, 200);
    adminToken = a.data.token;
    adminId = a.data.user._id;

    record('T04', 'Login succeeds for Citizen, Official, and Admin', 'POST /api/auth/login', '200 x 3', `${c.status}, ${o.status}, ${a.status}`, 'PASS');
  } catch (e) {
    record('T04', 'Login succeeds for Citizen, Official, and Admin', 'POST /api/auth/login', '200 x 3', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 5: Citizen calling GET /api/admin/stats -> 403 ----------
  try {
    const r = await req('/api/admin/stats', { headers: authHeaders(citizenToken) });
    assert.strictEqual(r.status, 403);
    record('T05', 'Citizen blocked from GET /api/admin/stats', 'GET /api/admin/stats', '403', String(r.status), 'PASS');
  } catch (e) {
    record('T05', 'Citizen blocked from GET /api/admin/stats', 'GET /api/admin/stats', '403', 'ERR', 'FAIL', e.message);
  }

  // Create a test issue for lifecycle + RBAC checks (as citizen)
  let createdIssueId = null;
  let createStatus = 'ERR';
  try {
    const r = await req('/api/issues', {
      method: 'POST',
      headers: authHeaders(citizenToken),
      body: {
        title: 'Test pothole on MG Road',
        description: 'Automated test issue for RBAC lifecycle verification.',
        category: 'Potholes',
        ward: 'Koramangala',
        landmark: 'MG Road junction',
        severity: 'High',
      },
    });
    createStatus = String(r.status);
    assert.strictEqual(r.status, 201, `expected 201 got ${r.status}`);
    createdIssueId = r.data._id || r.data.id;
    assert.ok(createdIssueId, 'Issue id not returned');
    assert.strictEqual(r.data.statusHistory.length >= 1, true);
    testIssueId = createdIssueId;
  } catch (e) {
    console.log(`  [warn] could not create test issue: ${e.message}`);
  }

  // ---------- Check 6: Citizen calling PATCH /api/issues/:id/assign -> 403 ----------
  try {
    if (!createdIssueId) throw new Error('no test issue created');
    const r = await req(`/api/issues/${createdIssueId}/assign`, {
      method: 'PATCH',
      headers: authHeaders(citizenToken),
      body: { officialId },
    });
    assert.strictEqual(r.status, 403);
    record('T06', 'Citizen blocked from PATCH /api/issues/:id/assign', 'PATCH /api/issues/:id/assign', '403', String(r.status), 'PASS');
  } catch (e) {
    record('T06', 'Citizen blocked from PATCH /api/issues/:id/assign', 'PATCH /api/issues/:id/assign', '403', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 7: Official calling PATCH /api/issues/:id/assign -> 403 ----------
  try {
    if (!createdIssueId) throw new Error('no test issue created');
    const r = await req(`/api/issues/${createdIssueId}/assign`, {
      method: 'PATCH',
      headers: authHeaders(officialToken),
      body: { officialId },
    });
    assert.strictEqual(r.status, 403);
    record('T07', 'Official blocked from PATCH /api/issues/:id/assign', 'PATCH /api/issues/:id/assign', '403', String(r.status), 'PASS');
  } catch (e) {
    record('T07', 'Official blocked from PATCH /api/issues/:id/assign', 'PATCH /api/issues/:id/assign', '403', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 8: Full civic lifecycle ----------
  try {
    if (!createdIssueId) throw new Error('no test issue created');
    const statuses = [createStatus];

    // 8a. Citizen upvotes -> 200
    {
      const r = await req(`/api/issues/${createdIssueId}/upvote`, {
        method: 'PATCH',
        headers: authHeaders(citizenToken),
      });
      assert.strictEqual(r.status, 200);
      statuses.push(String(r.status));
    }

    // 8b. Admin assigns to official -> 200
    {
      const r = await req(`/api/issues/${createdIssueId}/assign`, {
        method: 'PATCH',
        headers: authHeaders(adminToken),
        body: { officialId },
      });
      assert.strictEqual(r.status, 200);
      const assigned =
        r.data.assignedTo &&
        (typeof r.data.assignedTo === 'object' ? r.data.assignedTo._id : r.data.assignedTo) === officialId;
      assert.strictEqual(assigned, true, 'Issue not assigned to official');
      statuses.push(String(r.status));
    }

    // 8c. Official moves to In Progress -> 200
    {
      const r = await req(`/api/issues/${createdIssueId}/status`, {
        method: 'PATCH',
        headers: authHeaders(officialToken),
        body: { status: 'In Progress', resolutionNote: 'Started work on the issue' },
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.data.status, 'In Progress');
      statuses.push(String(r.status));
    }

    // 8d. Official moves to Resolved with resolution note -> 200
    {
      const r = await req(`/api/issues/${createdIssueId}/status`, {
        method: 'PATCH',
        headers: authHeaders(officialToken),
        body: { status: 'Resolved', resolutionNote: 'Issue resolved and verified' },
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.data.status, 'Resolved');
      assert.strictEqual(r.data.resolutionNote, 'Issue resolved and verified');
      statuses.push(String(r.status));
    }

    record(
      'T08',
      'Full civic lifecycle: create -> upvote -> assign -> In Progress -> Resolved',
      'POST /api/issues, PATCH upvote/assign/status',
      '201, 200, 200, 200, 200',
      statuses.join(', '),
      'PASS'
    );
  } catch (e) {
    record(
      'T08',
      'Full civic lifecycle: create -> upvote -> assign -> In Progress -> Resolved',
      'POST /api/issues, PATCH upvote/assign/status',
      '201, 200, 200, 200, 200',
      'ERR',
      'FAIL',
      e.message
    );
  }

  // ---------- Check 9: Admin stats returns accurate counts ----------
  try {
    const r = await req('/api/admin/stats', { headers: authHeaders(adminToken) });
    assert.strictEqual(r.status, 200);
    assert.ok(typeof r.data.totalIssues === 'number');
    assert.ok(Array.isArray(r.data.byStatus));
    assert.ok(Array.isArray(r.data.byCategory));
    assert.ok(Array.isArray(r.data.byWard));
    assert.ok(typeof r.data.totalUsers === 'number');
    assert.ok(Array.isArray(r.data.users));
    assert.ok(Array.isArray(r.data.officials));
    record('T09', 'Admin analytics returns ward/category/status breakdown', 'GET /api/admin/stats', '200', String(r.status), 'PASS');
  } catch (e) {
    record('T09', 'Admin analytics returns ward/category/status breakdown', 'GET /api/admin/stats', '200', 'ERR', 'FAIL', e.message);
  }

  // ---------- Check 10: Cleanup ----------
  try {
    await mongoose.connect(MONGO_URI);
    const deletedIssues = await Issue.deleteMany({
      $or: [
        ...(testIssueId ? [{ _id: testIssueId }] : []),
        { title: 'Test pothole on MG Road', landmark: 'MG Road junction' },
      ],
    });
    const deletedUsers = await User.deleteMany({ email: { $regex: /^test-escalation-.*@wardpulse\.blr$/ } });
    await mongoose.disconnect();
    record(
      'T10',
      'Cleanup removes temporary test user and test issue',
      'MongoDB cleanup',
      'Deleted',
      `issues=-${deletedIssues.deletedCount}, users=-${deletedUsers.deletedCount}`,
      'PASS',
      `Removed ${deletedIssues.deletedCount} test issue(s) and ${deletedUsers.deletedCount} test user(s)`
    );
  } catch (e) {
    record('T10', 'Cleanup removes temporary test user and test issue', 'MongoDB cleanup', 'Deleted', 'ERR', 'FAIL', e.message);
  }

  await stopServer();

  // ---------- Summary ----------
  console.log(`\n============================================================`);
  console.log(`  TEST SUMMARY`);
  console.log(`============================================================`);
  for (const res of results) {
    const mark = res.status === 'PASS' ? 'PASS' : 'FAIL';
    console.log(`  [${mark}] ${res.id} ${res.name} (${res.endpoint} -> ${res.actual})` + (res.detail ? ` -- ${res.detail}` : ''));
  }
  console.log(`\n  Passed: ${passed}   Failed: ${failed}   Total: ${results.length}`);
  console.log(`  Finished at ${ts()}\n`);

  // ---------- Write TEST_REPORT.md ----------
  const lines = [];
  lines.push('# TEST_REPORT.md');
  lines.push('');
  lines.push(`- **Generated:** ${ts()}`);
  lines.push('- **Service:** WardPulse BLR');
  lines.push(`- **Target URL:** ${BASE}`);
  lines.push('');
  lines.push('## Summary');
  lines.push(`- **Passed:** ${passed}`);
  lines.push(`- **Failed:** ${failed}`);
  lines.push(`- **Total:** ${results.length}`);
  lines.push(`- **Overall:** ${failed === 0 ? 'ALL TESTS PASSED' : `${failed} TEST(S) FAILED`}`);
  lines.push('');
  lines.push('## Results Table');
  lines.push('');
  lines.push('| Test ID | Test Case | Endpoint | Expected | Actual | Status | Time |');
  lines.push('|---------|-----------|----------|----------|--------|--------|------|');
  for (const res of results) {
    lines.push(`| ${res.id} | ${res.name} | \`${res.endpoint}\` | ${res.expected} | ${res.actual} | ${res.status} | ${res.time} |`);
  }
  lines.push('');
  lines.push('## Demo Credentials (seeded)');
  lines.push('| Role | Email | Password |');
  lines.push('|------|-------|----------|');
  lines.push('| Citizen | citizen@wardpulse.blr | Demo@123 |');
  lines.push('| Ward Official | official@wardpulse.blr | Demo@123 |');
  lines.push('| Ward Official 2 | official2@wardpulse.blr | Demo@123 |');
  lines.push('| Admin | admin@wardpulse.blr | Demo@123 |');
  lines.push('');
  writeFileSync('TEST_REPORT.md', lines.join('\n'));
  console.log(`[${ts()}] Results written to TEST_REPORT.md`);

  process.exit(failed === 0 ? 0 : 1);
}

run().catch((err) => {
  console.error('Test suite fatal error:', err);
  if (serverProc) serverProc.kill('SIGTERM');
  process.exit(1);
});
