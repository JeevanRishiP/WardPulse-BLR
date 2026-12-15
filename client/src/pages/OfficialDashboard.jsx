import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  User as UserIcon,
  RefreshCw,
  ArrowRight,
  MapPin,
  Tag,
  ListChecks,
  Gauge,
  Timer,
  CircleDot,
  Check,
  X,
  Lock,
  Inbox,
} from 'lucide-react';
import {
  PremiumButton,
  PremiumCard,
  PremiumBadge,
  PremiumTextarea,
  StatCard,
  EmptyState,
  cx,
} from '@/components/ui';

const NEXT_STATUS = { Open: 'In Progress', 'In Progress': 'Resolved', Resolved: null };
const STATUS_ORDER = ['Open', 'In Progress', 'Resolved'];
const STATUS_RAIL = {
  Open: 'bg-blue-400/70',
  'In Progress': 'bg-sand-400',
  Resolved: 'bg-lime-400',
};

const timeAgo = (iso) => {
  if (!iso) return 'just now';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

function StatusSteps({ status }) {
  const current = STATUS_ORDER.indexOf(status);
  return (
    <div className="flex items-center gap-1" aria-label={`Status: ${status}`}>
      {STATUS_ORDER.map((step, index) => (
        <span
          key={step}
          title={step}
          className={cx(
            'h-1 w-6 rounded-full transition-colors duration-300',
            index <= current ? 'bg-lime-400' : 'bg-white/[0.09]'
          )}
        />
      ))}
    </div>
  );
}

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
        (issue) =>
          issue.assignedTo &&
          (typeof issue.assignedTo === 'object' ? issue.assignedTo._id : issue.assignedTo) ===
            user._id
      );
      const scoped = allWard ? data.filter((issue) => issue.ward === user.ward) : mine;
      setIssues(scoped.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (e) {
      show(e.message || 'Failed to load queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  const counts = {
    Open: issues.filter((issue) => issue.status === 'Open').length,
    'In Progress': issues.filter((issue) => issue.status === 'In Progress').length,
    Resolved: issues.filter((issue) => issue.status === 'Resolved').length,
  };
  const closureRate = issues.length
    ? Math.round((counts.Resolved / issues.length) * 100)
    : 0;

  const handleTransition = async (id) => {
    const issue = issues.find((item) => item._id === id);
    if (!issue) return;
    const next = NEXT_STATUS[issue.status];
    if (!next) return;

    if (next === 'Resolved' && !resolutionNote.trim()) {
      show('Add a resolution note before closing this case', 'error');
      setPendingResolveId(id);
      return;
    }

    setUpdating((prev) => ({ ...prev, [id]: true }));
    try {
      const updated = await api.patch(`/issues/${id}/status`, {
        status: next,
        resolutionNote: next === 'Resolved' ? resolutionNote.trim() : undefined,
      });
      setIssues((prev) => prev.map((item) => (item._id === id ? updated : item)));
      if (next === 'Resolved') {
        setResolutionNote('');
        setPendingResolveId(null);
      }
      show(next === 'Resolved' ? 'Case closed with a note' : 'Work started — moved to In Progress', 'success');
    } catch (e) {
      show(e.message || 'Status update failed', 'error');
    } finally {
      setUpdating((prev) => ({ ...prev, [id]: false }));
    }
  };

  const cancelResolve = () => {
    setPendingResolveId(null);
    setResolutionNote('');
  };

  const isAssignedToMe = (issue) =>
    issue.assignedTo &&
    (typeof issue.assignedTo === 'object' ? issue.assignedTo._id : issue.assignedTo) === user._id;

  const reportedName = (issue) =>
    issue.reportedBy && typeof issue.reportedBy === 'object'
      ? issue.reportedBy.name
      : 'A citizen';

  return (
    <div className="space-y-6">
      {/* ---------------- Header ---------------- */}
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="animate-in">
          <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="dot-live" />
            Ward official
            <span className="text-mist-600">·</span>
            {user?.ward}
            <span className="text-mist-600">·</span>
            {issues.length} in queue
          </p>
          <h1 className="display mt-4 text-[42px] leading-[0.95] md:text-[56px]">
            The ward <em>desk.</em>
          </h1>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-mist-400">
            Assignments, transitions and closures — every action is timestamped against your
            name.
          </p>
        </div>

        <div className="flex items-center gap-2 animate-in stagger-1">
          <PremiumButton
            variant="outline"
            iconLeft={RefreshCw}
            onClick={loadQueue}
            disabled={loading}
          >
            {loading ? 'Syncing…' : 'Refresh queue'}
          </PremiumButton>
        </div>
      </header>

      {/* ---------------- KPIs ---------------- */}
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-4">
        <StatCard
          label="In queue"
          value={issues.length}
          icon={ListChecks}
          hint={allWard ? `All ${user?.ward} cases` : 'Assigned to you'}
          className="animate-in"
        />
        <StatCard
          label="Open"
          value={counts.Open}
          icon={CircleDot}
          hint="Not started yet"
          className="animate-in stagger-1"
        />
        <StatCard
          label="In progress"
          value={counts['In Progress']}
          icon={Timer}
          hint="Active with the ward"
          className="animate-in stagger-2"
        />
        <StatCard
          inverse
          label="Closure rate"
          value={`${closureRate}%`}
          icon={Gauge}
          hint={`${counts.Resolved} of ${issues.length} cases resolved`}
          className="animate-in stagger-3"
        />
      </div>

      {/* ---------------- Controls ---------------- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="segmented">
          <button
            type="button"
            data-active={!allWard}
            onClick={() => setAllWard(false)}
          >
            <ShieldCheck size={13} />
            Assigned to me
          </button>
          <button
            type="button"
            data-active={allWard}
            onClick={() => setAllWard(true)}
          >
            <MapPin size={13} />
            All {user?.ward} issues
          </button>
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">
          {allWard ? 'Read-only for unassigned cases' : 'Only your queue is actionable'}
        </p>
      </div>

      {/* ---------------- Queue ---------------- */}
      <div className="space-y-3">
        {loading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="panel p-5">
              <div className="flex gap-2">
                <div className="skeleton h-5 w-16" />
                <div className="skeleton h-5 w-14" />
              </div>
              <div className="skeleton mt-4 h-4 w-1/2" />
              <div className="skeleton mt-3 h-3 w-3/4" />
              <div className="skeleton mt-5 h-9 w-40" />
            </div>
          ))}

        {!loading &&
          issues.map((issue, index) => {
            const assigned = isAssignedToMe(issue);
            const next = NEXT_STATUS[issue.status];
            const canTransition = assigned && next;
            const busy = updating[issue._id];
            const resolving = pendingResolveId === issue._id;

            return (
              <article
                key={issue._id}
                className="panel panel-hover relative overflow-hidden animate-in"
                style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
              >
                <span
                  className={cx(
                    'absolute inset-y-0 left-0 w-[3px]',
                    STATUS_RAIL[issue.status] || STATUS_RAIL.Open
                  )}
                />

                <div className="grid gap-5 p-5 pl-6 desk:grid-cols-[1fr_230px]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <PremiumBadge type={issue.status} />
                      <PremiumBadge type={issue.severity} />
                      {assigned ? (
                        <span className="badge-premium badge-lime">Yours</span>
                      ) : (
                        <span className="badge-premium badge-neutral">
                          <Lock size={9} />
                          Read-only
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-[15.5px] font-semibold leading-snug tracking-[-0.01em] text-cream">
                      {issue.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-mist-400">
                      {issue.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.11em] text-mist-500">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={11} />
                        {issue.landmark}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Tag size={11} />
                        {issue.category}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <UserIcon size={11} />
                        {reportedName(issue)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={11} />
                        {timeAgo(issue.createdAt)}
                      </span>
                    </div>

                    {issue.resolutionNote && (
                      <div className="mt-4 rounded-xl border border-lime-400/15 bg-lime-400/[0.045] px-3.5 py-3">
                        <p className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-lime-400">
                          <CheckCircle2 size={11} />
                          Resolution note
                        </p>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-mist-300">
                          {issue.resolutionNote}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-4 desk:border-l desk:border-t-0 desk:pl-5 desk:pt-0">
                    <div>
                      <p className="eyebrow">Progress</p>
                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <StatusSteps status={issue.status} />
                        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-mist-500">
                          {STATUS_ORDER.indexOf(issue.status) + 1}/3
                        </span>
                      </div>
                    </div>

                    {resolving ? (
                      <div className="space-y-2">
                        <PremiumTextarea
                          label="Resolution note"
                          rows={3}
                          autoFocus
                          placeholder="What was fixed, and how can the citizen verify it?"
                          value={resolutionNote}
                          onChange={(e) => setResolutionNote(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <PremiumButton
                            size="sm"
                            className="flex-1"
                            iconLeft={Check}
                            disabled={busy || !resolutionNote.trim()}
                            loading={busy}
                            onClick={() => handleTransition(issue._id)}
                          >
                            Confirm
                          </PremiumButton>
                          <PremiumButton
                            size="sm"
                            variant="ghost"
                            iconLeft={X}
                            onClick={cancelResolve}
                            disabled={busy}
                          >
                            Cancel
                          </PremiumButton>
                        </div>
                      </div>
                    ) : canTransition ? (
                      <PremiumButton
                        variant={next === 'Resolved' ? 'primary' : 'dark'}
                        className="w-full"
                        iconRight={next === 'Resolved' ? CheckCircle2 : ArrowRight}
                        disabled={busy}
                        loading={busy}
                        onClick={() => handleTransition(issue._id)}
                      >
                        {next === 'Resolved' ? 'Resolve issue' : 'Start work'}
                      </PremiumButton>
                    ) : issue.status === 'Resolved' ? (
                      <span className="flex h-10 items-center justify-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/[0.06] font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-300">
                        <CheckCircle2 size={13} />
                        Closed
                      </span>
                    ) : (
                      <span className="flex h-10 items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist-500">
                        <Lock size={12} />
                        Not assigned
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

        {!loading && issues.length === 0 && (
          <EmptyState
            icon={allWard ? Inbox : CheckCircle2}
            title={allWard ? `No issues in ${user?.ward} yet` : 'Your queue is clear'}
            description={
              allWard
                ? 'Nothing has been reported in this ward yet. Check back after the next citizen report.'
                : "No cases are assigned to you right now. Switch to all ward issues to see what's moving."
            }
            action={
              !allWard && (
                <PremiumButton variant="dark" iconLeft={Inbox} onClick={() => setAllWard(true)}>
                  View all ward issues
                </PremiumButton>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
