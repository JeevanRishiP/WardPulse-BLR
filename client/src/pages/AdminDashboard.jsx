import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { ShieldAlert, List, CheckCircle2, Building2, User as UserIcon, Edit3 } from 'lucide-react';

const statusStyle = (s) => ({
  Open: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
}[s] || 'bg-slate-700/10 text-slate-400 border-slate-700/30');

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
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-sm text-slate-400">
          Platform oversight — KPIs, ward/category breakdown, issue master, and user management
        </p>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">Total issues</span>
          <div className="text-3xl font-bold text-white">{stats?.totalIssues ?? 0}</div>
        </div>
        <div className="card p-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">Open</span>
          <div className="text-3xl font-bold text-blue-400">{byStatusMap.Open ?? 0}</div>
        </div>
        <div className="card p-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">In Progress</span>
          <div className="text-3xl font-bold text-amber-400">{byStatusMap['In Progress'] ?? 0}</div>
        </div>
        <div className="card p-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">Resolved</span>
          <div className="text-3xl font-bold text-emerald-400">{byStatusMap.Resolved ?? 0}</div>
        </div>
      </div>

      {/* Breakdown tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-4">
          <h3 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <Building2 size={16} strokeWidth={2} className="text-brand-400" />
            Issues by Ward
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left pb-2 text-xs font-semibold text-slate-400">Ward</th>
                  <th className="text-right pb-2 text-xs font-semibold text-slate-400">Issues</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(byWardMap).map(([ward, count]) => (
                  <tr key={ward} className="border-b border-slate-800/50">
                    <td className="py-2 text-slate-300">{ward}</td>
                    <td className="py-2 text-right font-mono text-brand-400">{count}</td>
                  </tr>
                ))}
                {Object.keys(byWardMap).length === 0 && (
                  <tr><td colSpan={2} className="py-4 text-center text-slate-500 text-xs">No data</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card p-4">
          <h3 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <List size={16} strokeWidth={2} className="text-amber-400" />
            Issues by Category
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left pb-2 text-xs font-semibold text-slate-400">Category</th>
                  <th className="text-right pb-2 text-xs font-semibold text-slate-400">Issues</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(byCategoryMap).map(([cat, count]) => (
                  <tr key={cat} className="border-b border-slate-800/50">
                    <td className="py-2 text-slate-300">{cat}</td>
                    <td className="py-2 text-right font-mono text-brand-400">{count}</td>
                  </tr>
                ))}
                {Object.keys(byCategoryMap).length === 0 && (
                  <tr><td colSpan={2} className="py-4 text-center text-slate-500 text-xs">No data</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Master Issues Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-200 flex items-center gap-2">
            <ShieldAlert size={16} strokeWidth={2} className="text-rose-400" />
            Master Issues Table
          </h3>
          <button
            onClick={loadIssues}
            className="btn-outline px-3 py-1.5 text-xs"
            disabled={loading}
          >
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800">
              <tr>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Issue</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Ward</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Category</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Severity</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Status</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Reported by</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Assigned to</th>
                <th className="text-center pb-2 text-xs font-semibold text-slate-400">Assign official</th>
                <th className="text-center pb-2 text-xs font-semibold text-slate-400">Status override</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => {
                const reportedName =
                  issue.reportedBy && typeof issue.assignedTo === 'object'
                    ? issue.reportedBy.name
                    : 'A citizen';
                const assignedName =
                  issue.assignedTo && typeof issue.assignedTo === 'object'
                    ? issue.assignedTo.name
                    : 'Unassigned';
                return (
                  <tr
                    key={issue._id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3">
                      <div className="font-medium text-slate-200">{issue.title}</div>
                      <div className="text-[11px] text-slate-500">{issue.landmark}</div>
                    </td>
                    <td className="py-3 text-slate-300">{issue.ward}</td>
                    <td className="py-3 text-slate-300">{issue.category}</td>
                    <td className="py-3 text-slate-300">{issue.severity}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusStyle(issue.status)}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-300">{reportedName}</td>
                    <td className="py-3 text-slate-300">{assignedName}</td>
                    <td className="py-3 text-center">
                      <select
                        value={assigning[issue._id] ? '__loading__' : ''}
                        disabled={assigning[issue._id] || officials.length === 0}
                        onChange={(e) => {
                          if (e.target.value && e.target.value !== '__loading__') {
                            handleAssign(issue._id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="input input-xs w-full bg-slate-800"
                      >
                        <option value="">Assign…</option>
                        {officials.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-center">
                      <select
                        value={statusing[issue._id] ? '__loading__' : issue.status}
                        disabled={statusing[issue._id]}
                        onChange={(e) => {
                          if (e.target.value !== '__loading__') {
                            handleStatusOverride(issue._id, e.target.value);
                          }
                        }}
                        className="input input-xs w-full bg-slate-800"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr><td colSpan={9} className="py-8 text-center text-slate-500">No issues.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User & Role Management */}
      <div className="card">
        <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <Edit3 size={16} strokeWidth={2} className="text-brand-400" />
          User & Role Management
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800">
              <tr>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Name</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Email</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Ward</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Role</th>
                <th className="text-center pb-2 text-xs font-semibold text-slate-400">Update</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.users || []).map((u) => (
                <tr
                  key={u._id}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 text-slate-300">{u.name}</td>
                  <td className="py-3 text-slate-400 text-xs">{u.email}</td>
                  <td className="py-3 text-slate-300">{u.ward}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      u.role === 'admin'
                        ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                        : u.role === 'official'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <div className="flex gap-1">
                      <select
                        value={roleUpdating[u._id] ? '__loading__' : u.role}
                        disabled={roleUpdating[u._id]}
                        onChange={(e) => {
                          if (e.target.value !== '__loading__') {
                            handleRoleUpdate(u._id, e.target.value, u.ward);
                          }
                        }}
                        className="input input-xs bg-slate-800"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Changing a user's role to <b>official</b> enables them to update issues assigned to them.
        </p>
      </div>
    </div>
  );
}
