import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import {
  ShieldAlert,
  CheckCircle2,
  Building2,
  RefreshCw,
  Target,
  Users,
  Layers,
  CircleDot,
  Timer,
  UserCog,
  Inbox,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import {
  PremiumButton,
  PremiumCard,
  PremiumBadge,
  RoleBadge,
  StatCard,
  Avatar,
  EmptyState,
  Progress,
  cx,
} from '@/components/ui';

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const ROLES = ['citizen', 'official', 'admin'];

function BreakdownSkeleton() {
  const rows = [
    { label: 96, value: 74 },
    { label: 120, value: 58 },
    { label: 82, value: 46 },
    { label: 108, value: 34 },
    { label: 90, value: 24 },
  ];

  return (
    <div className="space-y-4" aria-hidden="true">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="flex items-center justify-between gap-3">
            <span
              className="h-2.5 animate-pulse rounded-full bg-white/[0.07]"
              style={{ width: `${row.label}px` }}
            />
            <span className="h-2 w-8 animate-pulse rounded-full bg-white/[0.05]" />
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.04]">
            <div
              className="h-full animate-pulse rounded-full bg-white/[0.09]"
              style={{ width: `${row.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState({});
  const [statusing, setStatusing] = useState({});
  const [roleUpdating, setRoleUpdating] = useState({});

  useEffect(() => {
    loadStats();
    loadIssues();
  }, []);

  const loadStats = async ({ silent = false } = {}) => {
    if (!silent) setStatsLoading(true);
    try {
      const data = await api.get('/admin/stats');
      setStats(data);
    } catch (e) {
      show(e.message || 'Failed to load stats', 'error');
    } finally {
      if (!silent) setStatsLoading(false);
    }
  };

  const loadIssues = async () => {
    setLoading(true);
    try {
      const data = await api.get('/issues');
      setIssues(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (e) {
      show(e.message || 'Failed to load issues', 'error');
    } finally {
      setLoading(false);
    }
  };

  const officials = (stats?.officials || []).map((official) => ({
    value: official._id,
    label: `${official.name} · ${official.ward}`,
  }));

  const handleAssign = async (id, officialId) => {
    if (!officialId) return;
    setAssigning((prev) => ({ ...prev, [id]: true }));
    try {
      const updated = await api.patch(`/issues/${id}/assign`, { officialId });
      setIssues((prev) => prev.map((issue) => (issue._id === id ? updated : issue)));
      show('Official assigned to the case', 'success');
    } catch (e) {
      show(e.message || 'Assign failed', 'error');
    } finally {
      setAssigning((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleStatusOverride = async (id, status) => {
    setStatusing((prev) => ({ ...prev, [id]: true }));
    try {
      const updated = await api.patch(`/issues/${id}/status`, {
        status,
        resolutionNote:
          status === 'Resolved' ? 'Closed by admin override.' : undefined,
      });
      setIssues((prev) => prev.map((issue) => (issue._id === id ? updated : issue)));
      show(`Status set to ${status}`, 'success');
    } catch (e) {
      show(e.message || 'Status override failed', 'error');
    } finally {
      setStatusing((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleRoleUpdate = async (id, role, ward) => {
    setRoleUpdating((prev) => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/admin/users/${id}/role`, { role, ward });
      await loadStats({ silent: true });
      show('User role updated', 'success');
    } catch (e) {
      show(e.message || 'Role update failed', 'error');
    } finally {
      setRoleUpdating((prev) => ({ ...prev, [id]: false }));
    }
  };

  const byStatusMap = {};
  (stats?.byStatus || []).forEach((entry) => {
    byStatusMap[entry._id] = entry.count;
  });
  const byCategoryMap = {};
  (stats?.byCategory || []).forEach((entry) => {
    byCategoryMap[entry._id] = entry.count;
  });
  const byWardMap = {};
  (stats?.byWard || []).forEach((entry) => {
    byWardMap[entry._id] = entry.count;
  });

  const totalIssues = stats?.totalIssues ?? issues.length;
  const resolvedCount = byStatusMap.Resolved ?? 0;
  const closureRate = totalIssues ? Math.round((resolvedCount / totalIssues) * 100) : 0;

  const wardRows = Object.entries(byWardMap).sort((a, b) => b[1] - a[1]);
  const categoryRows = Object.entries(byCategoryMap).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* ---------------- Header ---------------- */}
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="animate-in">
          <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="dot-live" />
            Admin oversight
            <span className="text-mist-600">·</span>
            {statsLoading ? 'Syncing live data' : `${stats?.totalUsers ?? 0} users`}
            <span className="text-mist-600">·</span>
            8 wards
          </p>
          <h1 className="display mt-4 text-[42px] leading-[0.95] md:text-[56px]">
            City <em>command.</em>
          </h1>
          <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-mist-400">
            One ledger for every ward, category and role. Assign officials, override status and
            keep the record honest.
          </p>
        </div>

        <div className="flex items-center gap-2 animate-in stagger-1">
          <PremiumButton
            variant="outline"
            iconLeft={RefreshCw}
            onClick={() => {
              loadStats();
              loadIssues();
            }}
          >
            Refresh all
          </PremiumButton>
        </div>
      </header>

      {/* ---------------- KPIs ---------------- */}
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-4">
        <StatCard
          inverse
          label="Total issues"
          value={statsLoading ? '—' : totalIssues}
          icon={Target}
          hint={statsLoading ? 'Syncing the city ledger…' : `${closureRate}% closure rate across the city`}
          className="animate-in"
        />
        <StatCard
          label="Open"
          value={statsLoading ? '—' : byStatusMap.Open ?? 0}
          icon={CircleDot}
          hint="Awaiting first action"
          className="animate-in stagger-1"
        />
        <StatCard
          label="In progress"
          value={statsLoading ? '—' : byStatusMap['In Progress'] ?? 0}
          icon={Timer}
          hint="Active ward cases"
          className="animate-in stagger-2"
        />
        <StatCard
          label="Resolved"
          value={statsLoading ? '—' : resolvedCount}
          icon={CheckCircle2}
          hint="Closed with a note"
          className="animate-in stagger-3"
        />
      </div>

      {/* ---------------- Breakdown ---------------- */}
      <div className="grid gap-4 desk:grid-cols-2">
        <PremiumCard className="animate-in stagger-1 p-5 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Geography</p>
              <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                Issues by ward
              </h2>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-lime-400">
              <Building2 size={15} strokeWidth={1.8} />
            </span>
          </div>

          <div className="mt-6 space-y-3.5">
            {statsLoading ? (
              <BreakdownSkeleton />
            ) : (
              <>
                {wardRows.map(([ward, count]) => (
                  <div key={ward}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12.5px] text-mist-300">{ward}</span>
                      <span className="font-mono text-[10px] text-mist-500">
                        {count} <span className="text-mist-600">·</span>{' '}
                        {Math.round((count / Math.max(totalIssues, 1)) * 100)}%
                      </span>
                    </div>
                    <Progress
                      value={totalIssues ? (count / totalIssues) * 100 : 0}
                      className="mt-1.5"
                    />
                  </div>
                ))}
                {wardRows.length === 0 && (
                  <p className="py-6 text-center text-[12px] text-mist-500">No ward data yet.</p>
                )}
              </>
            )}
          </div>
        </PremiumCard>

        <PremiumCard className="animate-in stagger-2 p-5 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Service lines</p>
              <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                Issues by category
              </h2>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-coral-400">
              <Layers size={15} strokeWidth={1.8} />
            </span>
          </div>

          <div className="mt-6 space-y-3.5">
            {statsLoading ? (
              <BreakdownSkeleton />
            ) : (
              <>
                {categoryRows.map(([category, count]) => (
                  <div key={category}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12.5px] text-mist-300">{category}</span>
                      <span className="font-mono text-[10px] text-mist-500">
                        {count} <span className="text-mist-600">·</span>{' '}
                        {Math.round((count / Math.max(totalIssues, 1)) * 100)}%
                      </span>
                    </div>
                    <Progress
                      value={totalIssues ? (count / totalIssues) * 100 : 0}
                      tone="coral"
                      className="mt-1.5"
                    />
                  </div>
                ))}
                {categoryRows.length === 0 && (
                  <p className="py-6 text-center text-[12px] text-mist-500">
                    No category data yet.
                  </p>
                )}
              </>
            )}
          </div>
        </PremiumCard>
      </div>

      {/* ---------------- Master table ---------------- */}
      <PremiumCard className="animate-in stagger-3 overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-coral-400">
              <ShieldAlert size={15} strokeWidth={1.8} />
            </span>
            <div>
              <p className="eyebrow">Master ledger</p>
              <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                Every issue, every action
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge-premium badge-neutral">{issues.length} rows</span>
            <PremiumButton
              size="sm"
              variant="dark"
              iconLeft={RefreshCw}
              onClick={loadIssues}
              disabled={loading}
            >
              {loading ? '…' : 'Refresh'}
            </PremiumButton>
          </div>
        </div>

        <p className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-600 md:hidden">
          <ArrowRight size={11} className="text-lime-400/70" />
          Swipe the ledger for all columns
        </p>

        <div className="overflow-x-auto">
          <table className="table-premium min-w-[1080px]">
            <thead>
              <tr>
                <th className="w-[22%]">Issue</th>
                <th>Ward</th>
                <th>Category</th>
                <th>Severity</th>
                <th className="text-center">Status</th>
                <th>Reported by</th>
                <th>Assigned to</th>
                <th className="text-center">Assign</th>
                <th className="text-center">Override</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => {
                const reportedName =
                  issue.reportedBy && typeof issue.reportedBy === 'object'
                    ? issue.reportedBy.name
                    : 'A citizen';
                const assignedId =
                  issue.assignedTo && typeof issue.assignedTo === 'object'
                    ? issue.assignedTo._id
                    : issue.assignedTo;
                const assignedName =
                  issue.assignedTo && typeof issue.assignedTo === 'object'
                    ? issue.assignedTo.name
                    : 'Unassigned';
                return (
                  <tr key={issue._id}>
                    <td>
                      <div className="max-w-[220px] truncate text-[12.5px] font-medium text-cream">
                        {issue.title}
                      </div>
                      <div className="mt-1 max-w-[220px] truncate font-mono text-[9px] uppercase tracking-[0.08em] text-mist-600">
                        {issue.landmark}
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-[12px]">{issue.ward}</td>
                    <td className="whitespace-nowrap text-[12px]">{issue.category}</td>
                    <td>
                      <PremiumBadge type={issue.severity} />
                    </td>
                    <td className="text-center">
                      <PremiumBadge type={issue.status} />
                    </td>
                    <td className="whitespace-nowrap text-[12px]">{reportedName}</td>
                    <td className="whitespace-nowrap text-[12px]">
                      <span className={assignedId ? 'text-cream' : 'text-mist-500'}>
                        {assignedName}
                      </span>
                    </td>
                    <td>
                      <select
                        value={assigning[issue._id] ? '__loading__' : assignedId || ''}
                        disabled={assigning[issue._id] || officials.length === 0}
                        onChange={(e) => {
                          if (e.target.value && e.target.value !== '__loading__') {
                            handleAssign(issue._id, e.target.value);
                          }
                        }}
                        className="select-inline min-w-[130px]"
                      >
                        <option value="" disabled>
                          Choose official…
                        </option>
                        {assigning[issue._id] && <option value="__loading__">Assigning…</option>}
                        {officials.map((official) => (
                          <option key={official.value} value={official.value}>
                            {official.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        value={statusing[issue._id] ? '__loading__' : issue.status}
                        disabled={statusing[issue._id]}
                        onChange={(e) => {
                          if (e.target.value !== '__loading__') {
                            handleStatusOverride(issue._id, e.target.value);
                          }
                        }}
                        className={cx('select-inline min-w-[110px]')}
                      >
                        {statusing[issue._id] && <option value="__loading__">Updating…</option>}
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10">
                    <EmptyState
                      icon={Inbox}
                      title="The ledger is empty"
                      description="No civic issues have been reported yet."
                      className="border-0 py-6"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </PremiumCard>

      {/* ---------------- User & role management ---------------- */}
      <PremiumCard className="animate-in stagger-4 overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-lime-400">
              <UserCog size={15} strokeWidth={1.8} />
            </span>
            <div>
              <p className="eyebrow">Access control</p>
              <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                People &amp; permissions
              </h2>
            </div>
          </div>
          <span className="badge-premium badge-neutral">
            <Users size={10} />
            {statsLoading ? 'Loading…' : `${stats?.totalUsers ?? 0} users`}
          </span>
        </div>

        <p className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-600 md:hidden">
          <ArrowRight size={11} className="text-lime-400/70" />
          Swipe to manage roles
        </p>

        <div className="overflow-x-auto">
          <table className="table-premium min-w-[720px]">
            <thead>
              <tr>
                <th className="w-[30%]">Name</th>
                <th>Email</th>
                <th>Ward</th>
                <th className="text-center">Role</th>
                <th className="text-center">Update role</th>
              </tr>
            </thead>
            <tbody>
              {statsLoading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center">
                    <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">
                      <RefreshCw size={12} className="animate-spin text-lime-400" />
                      Loading people &amp; permissions
                    </span>
                  </td>
                </tr>
              ) : (
                <>
                  {(stats?.users || []).map((entry) => (
                    <tr key={entry._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={entry.name} size="sm" />
                          <span className="text-[12.5px] font-medium text-cream">
                            {entry.name}
                          </span>
                          {entry._id === user?._id && (
                            <span className="badge-premium badge-neutral">You</span>
                          )}
                        </div>
                      </td>
                      <td className="font-mono text-[10.5px] text-mist-500">{entry.email}</td>
                      <td className="text-[12px]">{entry.ward}</td>
                      <td className="text-center">
                        <RoleBadge role={entry.role} />
                      </td>
                      <td>
                        <select
                          value={roleUpdating[entry._id] ? '__loading__' : entry.role}
                          disabled={roleUpdating[entry._id]}
                          onChange={(e) => {
                            if (e.target.value !== '__loading__') {
                              handleRoleUpdate(entry._id, e.target.value, entry.ward);
                            }
                          }}
                          className="select-inline min-w-[110px]"
                        >
                          {roleUpdating[entry._id] && (
                            <option value="__loading__">Updating…</option>
                          )}
                          {ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {(stats?.users || []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[12px] text-mist-500">
                        No users loaded.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <p className="flex items-center gap-2 border-t border-white/[0.07] px-5 py-3.5 font-mono text-[9px] uppercase tracking-[0.12em] text-mist-600 md:px-6">
          <ArrowUpRight size={11} className="text-lime-400/60" />
          Promoting a citizen to official unlocks the ward desk and assigned-case actions.
        </p>
      </PremiumCard>
    </div>
  );
}
