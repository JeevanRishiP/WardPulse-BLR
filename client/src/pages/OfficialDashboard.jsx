import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { ShieldAlert, List, Clock, CheckCircle2, Building2, User as UserIcon } from 'lucide-react';

const statusStyle = (s) => ({
  Open: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
}[s] || 'bg-slate-700/10 text-slate-400 border-slate-700/30');

const nextStatus = { Open: 'In Progress', 'In Progress': 'Resolved', Resolved: null };

export default function OfficialDashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [issues, setIssues] = useState([]);
  const [allWard, setAllWard] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState({});
  const [resolutionNote, setResolutionNote] = useState('');
  const [pendingResolveId, setPendingResolveId] = useState(null);

  useEffect(() => {
    loadQueue();
  }, [user?._id, allWard]);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await api.get('/issues');
      const mine = data.filter(
        (i) =>
          i.assignedTo &&
          (typeof i.assignedTo === 'object' ? i.assignedTo._id : i.assignedTo) ===
            user._id
      );
      const ward = allWard
        ? data.filter((i) => i.ward === user.ward)
        : mine;
      setIssues(ward.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (e) {
      show(e.message || 'Failed to load queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  const counts = {
    Open: issues.filter((i) => i.status === 'Open').length,
    'In Progress': issues.filter((i) => i.status === 'In Progress').length,
    Resolved: issues.filter((i) => i.status === 'Resolved').length,
  };

  const handleTransition = async (id) => {
    const issue = issues.find((i) => i._id === id);
    if (!issue) return;
    const next = nextStatus[issue.status];
    if (!next) return;

    if (next === 'Resolved' && !resolutionNote.trim()) {
      show('A resolution note is required before marking an issue as Resolved', 'error');
      setPendingResolveId(id);
      return;
    }

    setUpdating({ ...updating, [id]: true });
    try {
      const updated = await api.patch(`/issues/${id}/status`, {
        status: next,
        resolutionNote: next === 'Resolved' ? resolutionNote.trim() : undefined,
      });
      setIssues((prev) => prev.map((i) => (i._id === id ? updated : i)));
      if (next === 'Resolved') {
        setResolutionNote('');
        setPendingResolveId(null);
      }
      show(`Status updated to ${next}`, 'success');
    } catch (e) {
      show(e.message || 'Status update failed', 'error');
    } finally {
      setUpdating({ ...updating, [id]: false });
    }
  };

  const kpis = [
    { label: 'Assigned Open', value: counts.Open, icon: Clock, color: 'text-blue-400' },
    { label: 'In Progress', value: counts['In Progress'], icon: List, color: 'text-amber-400' },
    { label: 'Resolved', value: counts.Resolved, icon: CheckCircle2, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Ward Official Dashboard</h1>
        <p className="text-sm text-slate-400">
          Manage issues assigned to you in <span className="font-medium text-slate-200">{user.ward}</span> ward
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase">{k.label}</span>
              <k.icon size={20} className={k.color} />
            </div>
            <div className="text-3xl font-bold text-white">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} strokeWidth={2} className="text-amber-400" />
            <span className="font-semibold text-slate-200">
              {allWard ? `All ${user.ward} issues (read-only)` : 'My assigned queue'}
            </span>
          </div>
          <button
            onClick={() => setAllWard((v) => !v)}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            {allWard ? 'My assigned only' : 'View all ward issues'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800">
              <tr>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Issue</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Ward</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Severity</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Status</th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">Reported by</th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => {
                const assigned =
                  issue.assignedTo &&
                  (typeof issue.assignedTo === 'object' ? issue.assignedTo._id : issue.assignedTo) ===
                    user._id;
                const next = nextStatus[issue.status];
                const canTransition = assigned && next;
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
                    <td className="py-3 text-slate-300">{issue.severity}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusStyle(issue.status)}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-300">
                      {issue.reportedBy
                        ? typeof issue.reportedBy === 'object'
                          ? issue.reportedBy.name
                          : 'A citizen'
                        : 'A citizen'}
                    </td>
                    <td className="py-3 text-right">
                      {!assigned ? (
                        <span className="text-[11px] text-slate-500">Read-only</span>
                      ) : (
                        <>
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => handleTransition(issue._id)}
                              disabled={updating[issue._id] || !next}
                              className="w-full py-1.5 rounded-lg border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold hover:bg-brand-500/20 disabled:opacity-50 transition-colors"
                            >
                              {updating[issue._id] ? 'Updating...' : `Move to ${next}`}
                            </button>
                            {pendingResolveId === issue._id && (
                              <div className="mt-1.5">
                                <label className="text-[10px] font-semibold text-slate-400 uppercase mb-1">
                                  Resolution note
                                </label>
                                <textarea
                                  className="input input-sm w-48"
                                  value={resolutionNote}
                                  onChange={(e) => setResolutionNote(e.target.value)}
                                  placeholder="Enter resolution note..."
                                ></textarea>
                                <button
                                  onClick={() => handleTransition(issue._id)}
                                  disabled={updating[issue._id] || !resolutionNote.trim()}
                                  className="mt-1 w-full py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50"
                                >
                                  Confirm Resolved
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No issues in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
