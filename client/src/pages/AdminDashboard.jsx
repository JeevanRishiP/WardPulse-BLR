import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { ShieldAlert, List, CheckCircle2, Building2, User as UserIcon, Edit3, RefreshCw, ArrowRight, Target } from 'lucide-react';
import { PremiumButton, PremiumCard, PremiumBadge, StatCard } from '@/components/ui';

const statusStyle = (s) => ({
  Open: 'badge-open',
  'In Progress': 'badge-inprogress',
  Resolved: 'badge-resolved',
}[s] || 'badge-open');

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const ROLES = ['citizen', 'official', 'admin'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState({});
  const [statusing, setStatusing] = useState({});
  const [roleUpdating, setRoleUpdating] = useState({});

  useEffect(() => {
    loadStats();
    loadIssues();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.get('/admin/stats');
      setStats(data);
    } catch (e) {
      show(e.message || 'Failed to load stats', 'error');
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

  const officials = (stats?.officials || []).map((o) => ({
    value: o._id,
    label: `${o.name} (${o.ward})`,
  }));

  const handleAssign = async (id, officialId) => {
    setAssigning({ ...assigning, [id]: true });
    try {
      const updated = await api.patch(`/issues/${id}/assign`, { officialId });
      setIssues((prev) => prev.map((i) => (i._id === id ? updated : i)));
      show('Official assigned', 'success');
    } catch (e) {
      show(e.message || 'Assign failed', 'error');
    } finally {
      setAssigning({ ...assigning, [id]: false });
    }
  };

  const handleStatusOverride = async (id, status) => {
    setStatusing({ ...statusing, [id]: true });
    try {
      const updated = await api.patch(`/issues/${id}/status`, {
        status,
        resolutionNote: `Status overridden by admin to ${status}`,
      });
      setIssues((prev) => prev.map((i) => (i._id === id ? updated : i)));
      show(`Status set to ${status}`, 'success');
    } catch (e) {
      show(e.message || 'Status override failed', 'error');
    } finally {
      setStatusing({ ...statusing, [id]: false });
    }
  };

  const handleRoleUpdate = async (id, role, ward) => {
    setRoleUpdating({ ...roleUpdating, [id]: true });
    try {
      await api.patch(`/admin/users/${id}/role`, { role, ward });
      await loadStats();
      show('User role updated', 'success');
    } catch (e) {
      show(e.message || 'Role update failed', 'error');
    } finally {
      setRoleUpdating({ ...roleUpdating, [id]: false });
    }
  };

  const byStatusMap = {};
  (stats?.byStatus || []).forEach((b) => { byStatusMap[b._id] = b.count; });
  const byCategoryMap = {};
  (stats?.byCategory || []).forEach((b) => { byCategoryMap[b._id] = b.count; });
  const byWardMap = {};
  (stats?.byWard || []).forEach((b) => { byWardMap[b._id] = b.count; });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-up duration-500">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Platform oversight — KPIs, ward/category breakdown, issue master, and user management
          </p>
        </div>
        <PremiumButton variant="outline" onClick={() => { loadStats(); loadIssues(); }} iconLeft={{ component: RefreshCw, className: '' }}>
          Refresh all
        </PremiumButton>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total issues"
          value={stats?.totalIssues ?? 0}
          icon={Target}
          color="text-slate-400"
        />
        <StatCard
          label="Open"
          value={byStatusMap.Open ?? 0}
          icon={List}
          color="text-blue-400"
        />
        <StatCard
          label="In Progress"
          value={byStatusMap['In Progress'] ?? 0}
          icon={List}
          color="text-amber-400"
        />
        <StatCard
          label="Resolved"
          value={byStatusMap.Resolved ?? 0}
          icon={CheckCircle2}
          color="text-emerald-400"
        />
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PremiumCard className="p-5">
          <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Building2 size={16} strokeWidth={2} className="text-brand-500" />
            Issues by Ward
          </h3>
          <div className="space-y-2">
            {Object.entries(byWardMap).map(([ward, count]) => (
              <div key={ward} className="flex items-center justify-between py-2 text-sm">
                <span className="text-slate-300">{ward}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">{count}</span>
                </div>
              </div>
            ))}
            {Object.keys(byWardMap).length === 0 && (
              <p className="text-xs text-slate-500 text-center py-4">No data</p>
            )}
          </div>
        </PremiumCard>
        <PremiumCard className="p-5">
          <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <List size={16} strokeWidth={2} className="text-amber-400" />
            Issues by Category
          </h3>
          <div className="space-y-2">
            {Object.entries(byCategoryMap).map(([cat, count]) => (
              <div key={cat} className="flex items-center justify-between py-2 text-sm">
                <span className="text-slate-300">{cat}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-brand-500">{count}</span>
                </div>
              </div>
            ))}
            {Object.keys(byCategoryMap).length === 0 && (
              <p className="text-xs text-slate-500 text-center py-4">No data</p>
            )}
          </div>
        </PremiumCard>
      </div>

      {/* Master Issues Table */}
      <PremiumCard className="p-0">
        <div className="p-6 border-b border-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} strokeWidth={2} className="text-rose-400" />
            <h3 className="font-semibold text-slate-200">Master Issues Table</h3>
          </div>
          <button
            onClick={loadIssues}
            className="px-4 py-2 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:border-slate-500 hover:text-white transition-all duration-200 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? '...' : 'Refresh'}
          </button>
        </div>
        <div className="overflow-x-auto p-4">
          <table className="table-premium">
            <thead>
              <tr>
                <th className="w-1/4">Issue</th>
                <th>Ward</th>
                <th>Category</th>
                <th>Severity</th>
                <th className="text-center">Status</th>
                <th>Reported by</th>
                <th>Assigned to</th>
                <th className="text-center">Assign official</th>
                <th className="text-center">Status override</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => {
                const reportedName =
                  issue.reportedBy && typeof issue.reportedBy === 'object'
                    ? issue.reportedBy.name
                    : 'A citizen';
                const assignedName =
                  issue.assignedTo && typeof issue.assignedTo === 'object'
                    ? issue.assignedTo.name
                    : 'Unassigned';
                return (
                  <tr key={issue._id} className="group">
                    <td className="py-4">
                      <div className="font-medium text-slate-200 text-sm">{issue.title}</div>
                      <div className="text-[11px] text-slate-500 mt-1">{issue.landmark}</div>
                    </td>
                    <td className="py-4 text-slate-300 text-sm">{issue.ward}</td>
                    <td className="py-4 text-slate-300 text-sm">{issue.category}</td>
                    <td className="py-4 text-slate-300 text-sm">{issue.severity}</td>
                    <td className="py-4 text-center">
                      <PremiumBadge type={issue.status} className="text-xs" />
                    </td>
                    <td className="py-4 text-slate-300 text-sm">{reportedName}</td>
                    <td className="py-4 text-slate-300 text-sm">{assignedName}</td>
                    <td className="py-4 text-center">
                      <select
                        value={assigning[issue._id] ? '__loading__' : ''}
                        disabled={assigning[issue._id] || officials.length === 0}
                        onChange={(e) => {
                          if (e.target.value && e.target.value !== '__loading__') {
                            handleAssign(issue._id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full py-2 px-3 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-colors"
                      >
                        <option value="" className="text-slate-500">Assign…</option>
                        {officials.map((o) => (
                          <option key={o.value} value={o.value} className="text-slate-300">
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 text-center">
                      <select
                        value={statusing[issue._id] ? '__loading__' : issue.status}
                        disabled={statusing[issue._id]}
                        onChange={(e) => {
                          if (e.target.value !== '__loading__') {
                            handleStatusOverride(issue._id, e.target.value);
                          }
                        }}
                        className="w-full py-2 px-3 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-colors"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="text-slate-300">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">No issues.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </PremiumCard>

      {/* User & Role Management */}
      <PremiumCard className="p-0 animate-in fade-in duration-500 delay-200">
        <div className="p-6 border-b border-slate-800/50">
          <div className="flex items-center gap-2">
            <Edit3 size={16} strokeWidth={2} className="text-brand-500" />
            <h3 className="font-semibold text-slate-200">User & Role Management</h3>
          </div>
        </div>
        <div className="overflow-x-auto p-4">
          <table className="table-premium">
            <thead>
              <tr>
                <th className="w-1/4">Name</th>
                <th>Email</th>
                <th>Ward</th>
                <th className="text-center">Role</th>
                <th className="text-center">Update role</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.users || []).map((u) => (
                <tr key={u._id} className="group">
                  <td className="py-4 text-slate-300 text-sm">{u.name}</td>
                  <td className="py-4 text-slate-500 text-xs">{u.email}</td>
                  <td className="py-4 text-slate-300 text-sm">{u.ward}</td>
                  <td className="py-4 text-center">
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-bold border ${
                      u.role === 'admin'
                        ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                        : u.role === 'official'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <select
                      value={roleUpdating[u._id] ? '__loading__' : u.role}
                      disabled={roleUpdating[u._id]}
                      onChange={(e) => {
                        if (e.target.value !== '__loading__') {
                          handleRoleUpdate(u._id, e.target.value, u.ward);
                        }
                      }}
                      className="w-full py-2 px-3 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-colors"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r} className="text-slate-300">
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 text-[11px] text-slate-500 border-t border-slate-800/50">
          Changing a user's role to <strong className="text-slate-300">official</strong> enables them to update issues assigned to them.
        </p>
      </PremiumCard>
    </div>
  );
}
