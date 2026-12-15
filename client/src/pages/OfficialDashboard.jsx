import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { ShieldAlert, List, CheckCircle2, Building2, Clock, User as UserIcon, RefreshCw, ArrowRight, MoreHorizontal } from 'lucide-react';
import { PremiumButton, PremiumCard, PremiumBadge, StatCard } from '@/components/ui';

const statusStyle = (s) => ({
  Open: 'badge-open',
  'In Progress': 'badge-inprogress',
  Resolved: 'badge-resolved',
}[s] || 'badge-open');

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
    { label: 'Assigned Open', value: counts.Open, icon: Clock, color: 'text-blue-400', trend: 12, trendLabel: 'vs last week' },
    { label: 'In Progress', value: counts['In Progress'], icon: List, color: 'text-amber-400', trend: -5, trendLabel: 'vs last week' },
    { label: 'Resolved', value: counts.Resolved, icon: CheckCircle2, color: 'text-emerald-400', trend: 18, trendLabel: 'vs last week' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-up duration-500">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Ward Official Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage issues assigned to you in{' '}
            <span className="font-medium text-slate-200">{user.ward}</span> ward
          </p>
        </div>
        <PremiumButton
          variant="outline"
          onClick={loadQueue}
          disabled={loading}
          iconLeft={{ component: RefreshCw, className: '' }}
        >
          {loading ? 'Refreshing...' : 'Refresh queue'}
        </PremiumButton>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <StatCard key={k.label} {...k} />
        ))}
      </div>

      <PremiumCard className="animate-in slide-up duration-500 delay-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} strokeWidth={2} className="text-amber-400" />
            <span className="font-semibold text-slate-200">
              {allWard ? `All ${user.ward} issues (read-only)` : 'My assigned queue'}
            </span>
          </div>
          <button
            onClick={() => setAllWard((v) => !v)}
            className="px-4 py-2 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:border-slate-500 hover:text-white transition-all duration-200"
          >
            {allWard ? 'My assigned only' : 'View all ward issues'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="table-premium">
            <thead>
              <tr>
                <th className="w-1/3">Issue</th>
                <th>Ward</th>
                <th>Severity</th>
                <th className="text-center">Status</th>
                <th>Reported by</th>
                <th className="text-right">Action</th>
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
                    className="group hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-4">
                      <div className="font-medium text-slate-200 text-sm">{issue.title}</div>
                      <div className="text-[11px] text-slate-500 mt-1">{issue.landmark}</div>
                    </td>
                    <td className="py-4 text-slate-300 text-sm">{issue.ward}</td>
                    <td className="py-4 text-slate-300 text-sm">{issue.severity}</td>
                    <td className="py-4 text-center">
                      <PremiumBadge type={issue.status} className="text-xs" />
                    </td>
                    <td className="py-4 text-slate-300 text-sm">
                      {issue.reportedBy
                        ? typeof issue.reportedBy === 'object'
                          ? issue.reportedBy.name
                          : 'A citizen'
                        : 'A citizen'}
                    </td>
                    <td className="py-4 text-right">
                      {!assigned ? (
                        <span className="text-[11px] text-slate-500">Read-only</span>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {updating[issue._id] ? (
                            <PremiumButton variant="outline" className="w-full py-2 text-xs" disabled>
                              Updating...
                            </PremiumButton>
                          ) : pendingResolveId === issue._id ? (
                            <>
                              <PremiumInput
                                label="Resolution note (required)"
                                value={resolutionNote}
                                onChange={(e) => setResolutionNote(e.target.value)}
                                placeholder="Enter resolution note..."
                                className="w-full"
                              />
                              <PremiumButton
                                variant="emerald"
                                className="w-full py-2.5 text-xs"
                                disabled={updating[issue._id] || !resolutionNote.trim()}
                                onClick={() => handleTransition(issue._id)}
                                iconRight={{ component: ArrowRight, className: 'ml-1' }}
                              >
                                Confirm Resolved
                              </PremiumButton>
                            </>
                          ) : canTransition ? (
                            <PremiumButton
                              variant="emerald"
                              className="w-full py-2.5 text-xs"
                              onClick={() => handleTransition(issue._id)}
                              iconRight={{ component: ArrowRight, className: 'ml-1' }}
                            >
                              Move to {next}
                            </PremiumButton>
                          ) : (
                            <PremiumButton variant="outline" className="w-full py-2 text-xs" disabled>
                              No action
                            </PremiumButton>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-500 mx-auto mb-3">
                      <List size={24} strokeWidth={2} />
                    </div>
                    <p className="text-sm">No issues in this view.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </PremiumCard>
    </div>
  );
}
