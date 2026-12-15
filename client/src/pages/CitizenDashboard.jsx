import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import {
  Plus,
  ThumbsUp,
  MapPin,
  Clock,
  MessageSquare,
  User as UserIcon,
  RefreshCw,
  ArrowRight,
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  Waves,
  Tag,
  Inbox,
  Activity,
  CircleDot,
  Gauge,
  Sparkles,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  PremiumButton,
  PremiumCard,
  PremiumBadge,
  PremiumInput,
  PremiumSelect,
  PremiumTextarea,
  StatCard,
  EmptyState,
  Progress,
  cx,
} from '@/components/ui';

const WARDS = [
  'Koramangala',
  'Indiranagar',
  'Whitefield',
  'Yelahanka',
  'Jayanagar',
  'Malleswaram',
  'HSR Layout',
  'Bellandur',
];
const CATEGORIES = [
  'Potholes',
  'Garbage Blackspot',
  'Water Supply',
  'Streetlights',
  'Lake Pollution',
];
const SEVERITIES = ['Low', 'Medium', 'High'];

const CATEGORY_ICON = {
  Potholes: Construction,
  'Garbage Blackspot': Trash2,
  'Water Supply': Droplets,
  Streetlights: Lightbulb,
  'Lake Pollution': Waves,
};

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

const emptyFilters = { ward: '', status: '', category: '' };

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    ward: user?.ward || 'Koramangala',
    landmark: '',
    severity: 'Medium',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchIssues(emptyFilters);
  }, []);

  const fetchIssues = async (nextFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextFilters.ward) params.set('ward', nextFilters.ward);
      if (nextFilters.status) params.set('status', nextFilters.status);
      if (nextFilters.category) params.set('category', nextFilters.category);
      const data = await api.get(`/issues?${params.toString()}`);
      setIssues(data);
    } catch (e) {
      show(e.message || 'Failed to load issues', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!form.category) {
      show('Pick a category before submitting', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/issues', form);
      show('Issue reported — your ward can see it now', 'success');
      setForm({
        title: '',
        description: '',
        category: '',
        ward: user?.ward || 'Koramangala',
        landmark: '',
        severity: 'Medium',
      });
      fetchIssues();
    } catch (e) {
      show(e.message || 'Failed to report issue', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const updated = await api.patch(`/issues/${id}/upvote`);
      setIssues((prev) => prev.map((issue) => (issue._id === id ? updated : issue)));
    } catch (e) {
      show(e.message || 'Upvote failed', 'error');
    }
  };

  if (user?.role === 'official') {
    return <Navigate to="/official" replace />;
  }

  const canUpvote = user?.role === 'citizen';
  const userUpvoted = (issue) =>
    (issue.upvotes || []).some(
      (u) => (typeof u === 'object' ? u._id : u) === user?._id
    );
  const isMine = (issue) =>
    (issue.reportedBy && typeof issue.reportedBy === 'object'
      ? issue.reportedBy._id
      : issue.reportedBy) === user?._id;

  const reportedName = (issue) =>
    issue.reportedBy && typeof issue.reportedBy === 'object'
      ? issue.reportedBy.name
      : 'A citizen';
  const assignedName = (issue) =>
    issue.assignedTo && typeof issue.assignedTo === 'object'
      ? issue.assignedTo.name
      : null;

  const total = issues.length;
  const counts = {
    Open: issues.filter((i) => i.status === 'Open').length,
    'In Progress': issues.filter((i) => i.status === 'In Progress').length,
    Resolved: issues.filter((i) => i.status === 'Resolved').length,
  };
  const resolutionRate = total ? Math.round((counts.Resolved / total) * 100) : 0;
  const mineCount = issues.filter(isMine).length;

  const categoryBreakdown = CATEGORIES.map((category) => ({
    category,
    count: issues.filter((i) => i.category === category).length,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const hour = now.getHours();
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const firstName = (user?.name || 'Citizen').split(' ')[0];

  const scrollToComposer = () => {
    document.getElementById('composer')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const filtersActive = Boolean(filters.ward || filters.status || filters.category);

  return (
    <div className="space-y-6">
      {/* ---------------- Header ---------------- */}
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="animate-in">
          <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="dot-live" />
            {dateLabel}
            <span className="text-mist-600">·</span>
            {user?.ward}
            <span className="text-mist-600">·</span>
            {mineCount} {mineCount === 1 ? 'report' : 'reports'} from you
          </p>
          <h1 className="display mt-4 text-[42px] leading-[0.95] md:text-[56px]">
            Good {timeOfDay}, <em>{firstName}.</em>
          </h1>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-mist-400">
            Every pothole, blackspot and dry tap you flag becomes a tracked, assigned and
            time-stamped case.
          </p>
        </div>

        <div className="flex items-center gap-2 animate-in stagger-1">
          <PremiumButton
            variant="outline"
            iconLeft={RefreshCw}
            onClick={() => fetchIssues()}
            disabled={loading}
          >
            {loading ? 'Syncing…' : 'Refresh'}
          </PremiumButton>
          <PremiumButton iconLeft={Plus} onClick={scrollToComposer}>
            Report an issue
          </PremiumButton>
        </div>
      </header>

      {/* ---------------- Stats ---------------- */}
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-4">
        <StatCard
          inverse
          label="Resolution rate"
          value={`${resolutionRate}%`}
          icon={Gauge}
          hint={`${counts.Resolved} of ${total} tracked cases closed`}
          className="animate-in"
        />
        <StatCard
          label="Live in feed"
          value={total}
          icon={Activity}
          hint="Across all Bengaluru wards"
          className="animate-in stagger-1"
        />
        <StatCard
          label="Open now"
          value={counts.Open}
          icon={CircleDot}
          hint="Awaiting first action"
          className="animate-in stagger-2"
        />
        <StatCard
          label="In progress"
          value={counts['In Progress']}
          icon={SlidersHorizontal}
          hint="Being worked by officials"
          className="animate-in stagger-3"
        />
      </div>

      {/* ---------------- Composer + ward pulse ---------------- */}
      <div className="grid gap-4 desk:grid-cols-12">
        <PremiumCard className="animate-in p-5 md:p-7 desk:col-span-7" id="composer">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl border border-lime-400/20 bg-lime-400/10 text-lime-300">
                <Plus size={18} strokeWidth={1.9} />
              </span>
              <div>
                <p className="eyebrow">New civic case</p>
                <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                  File a report
                </h2>
              </div>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-600">
              Step 01
            </span>
          </div>

          <form onSubmit={handleReport} className="mt-6 space-y-5">
            <div>
              <label className="label-premium">
                Category <span className="text-coral-400">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => {
                  const Icon = CATEGORY_ICON[category];
                  const active = form.category === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setForm({ ...form, category: active ? '' : category })
                      }
                      className={cx('chip', active && 'chip-active')}
                    >
                      <Icon size={13} strokeWidth={1.9} />
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <PremiumInput
              label="Issue title"
              placeholder="e.g. Deep pothole swallowing 8th Main Road"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <PremiumSelect
                label="Ward"
                required
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
              >
                {WARDS.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </PremiumSelect>
              <PremiumInput
                label="Landmark"
                placeholder="e.g. Near BDA Complex"
                required
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label className="label-premium mb-0">Severity</label>
              <div className="segmented">
                {SEVERITIES.map((severity) => (
                  <button
                    key={severity}
                    type="button"
                    data-active={form.severity === severity}
                    onClick={() => setForm({ ...form, severity })}
                  >
                    <span
                      className={cx(
                        'h-1.5 w-1.5 rounded-full',
                        severity === 'Low'
                          ? 'bg-moss-300'
                          : severity === 'Medium'
                            ? 'bg-sand-400'
                            : 'bg-coral-400'
                      )}
                    />
                    {severity}
                  </button>
                ))}
              </div>
            </div>

            <PremiumTextarea
              label="Description"
              placeholder="What is wrong, how long has it been there, and who does it affect?"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-[10.5px] text-mist-500">
                <ShieldCheck size={12} className="text-lime-400/70" />
                Goes straight to the ward queue — timestamped and traceable.
              </p>
              <PremiumButton
                type="submit"
                loading={submitting}
                iconRight={ArrowRight}
                className="w-full sm:w-auto"
              >
                {submitting ? 'Filing…' : 'Submit report'}
              </PremiumButton>
            </div>
          </form>
        </PremiumCard>

        <div className="space-y-4 desk:col-span-5">
          <PremiumCard className="animate-in stagger-1 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Live distribution</p>
                <h2 className="mt-1 text-[16px] font-semibold tracking-tight text-cream">
                  Ward pulse
                </h2>
              </div>
              <span className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1">
                <span className="dot-live" />
                <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-400">
                  Live
                </span>
              </span>
            </div>

            <div className="mt-6 flex h-2 overflow-hidden rounded-full bg-white/[0.05]">
              <span
                className="bg-blue-400/80 transition-all duration-700"
                style={{ width: `${total ? (counts.Open / total) * 100 : 0}%` }}
              />
              <span
                className="bg-sand-400/90 transition-all duration-700"
                style={{ width: `${total ? (counts['In Progress'] / total) * 100 : 0}%` }}
              />
              <span
                className="bg-lime-400 transition-all duration-700"
                style={{ width: `${total ? (counts.Resolved / total) * 100 : 0}%` }}
              />
            </div>

            <div className="mt-5 space-y-3">
              {[
                ['Open', counts.Open, 'bg-blue-400'],
                ['In progress', counts['In Progress'], 'bg-sand-400'],
                ['Resolved', counts.Resolved, 'bg-lime-400'],
              ].map(([label, count, dot]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={cx('h-1.5 w-1.5 rounded-full', dot)} />
                  <span className="text-[12.5px] text-mist-300">{label}</span>
                  <span className="ml-auto font-mono text-[11px] text-cream">{count}</span>
                  <span className="w-10 text-right font-mono text-[9.5px] text-mist-600">
                    {total ? Math.round((count / total) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>

            <div className="my-5 hairline" />

            <p className="eyebrow">Top categories</p>
            <div className="mt-3 space-y-3">
              {categoryBreakdown.map(({ category, count }) => (
                <div key={category}>
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-mist-300">{category}</span>
                    <span className="font-mono text-[10px] text-mist-500">{count}</span>
                  </div>
                  <Progress
                    value={total ? (count / total) * 100 : 0}
                    className="mt-1.5"
                  />
                </div>
              ))}
              {categoryBreakdown.length === 0 && (
                <p className="text-[11.5px] text-mist-500">
                  No reports yet. Yours could be the first.
                </p>
              )}
            </div>
          </PremiumCard>

          <div className="panel panel-inverse animate-in stagger-2 p-6">
            <div className="flex items-start justify-between gap-3">
              <p className="eyebrow">Community power</p>
              <Sparkles size={16} strokeWidth={1.8} className="text-ink-950/50" />
            </div>
            <p className="mt-4 font-display text-[27px] leading-[1.02] text-ink-950">
              One report.
              <br />
              <span className="italic">One less</span> broken street.
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-950/65">
              Upvote what affects your street. Volume is visible to ward officials and moves
              issues up the queue.
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- Feed ---------------- */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Across Bengaluru</p>
            <h2 className="display mt-2 text-[32px] leading-none">The feed.</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge-premium badge-neutral">{total} issues</span>
            {filtersActive && (
              <button
                type="button"
                onClick={() => {
                  setFilters(emptyFilters);
                  fetchIssues(emptyFilters);
                }}
                className="font-mono text-[9px] uppercase tracking-[0.14em] text-lime-400 transition-colors hover:text-lime-300"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        <PremiumCard className="p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
            <PremiumSelect
              label="Ward"
              value={filters.ward}
              onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
            >
              <option value="">All wards</option>
              {WARDS.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </PremiumSelect>
            <PremiumSelect
              label="Status"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </PremiumSelect>
            <PremiumSelect
              label="Category"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </PremiumSelect>
            <PremiumButton
              variant="dark"
              className="md:mb-0"
              iconLeft={RefreshCw}
              onClick={() => fetchIssues()}
              disabled={loading}
            >
              Apply
            </PremiumButton>
          </div>
        </PremiumCard>

        <div className="space-y-3">
          {loading &&
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="panel p-5">
                <div className="flex gap-2">
                  <div className="skeleton h-5 w-16" />
                  <div className="skeleton h-5 w-14" />
                </div>
                <div className="skeleton mt-4 h-4 w-2/3" />
                <div className="skeleton mt-2.5 h-3 w-full" />
                <div className="skeleton mt-2 h-3 w-4/5" />
                <div className="skeleton mt-4 h-3 w-1/2" />
              </div>
            ))}

          {!loading &&
            issues.map((issue, index) => {
              const upvoted = userUpvoted(issue);
              const mine = isMine(issue);
              const assigned = assignedName(issue);
              return (
                <article
                  key={issue._id}
                  className="panel panel-hover group relative overflow-hidden animate-in"
                  style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
                >
                  <span
                    className={cx(
                      'absolute inset-y-0 left-0 w-[3px]',
                      STATUS_RAIL[issue.status] || STATUS_RAIL.Open
                    )}
                  />

                  <div className="flex flex-col gap-4 p-5 pl-6 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <PremiumBadge type={issue.status} />
                        <PremiumBadge type={issue.severity} />
                        {mine && (
                          <span className="badge-premium badge-lime">Yours</span>
                        )}
                        {assigned && (
                          <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-mist-500 sm:flex">
                            <ShieldCheck size={11} className="text-lime-400/70" />
                            {assigned}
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
                          {issue.landmark}, {issue.ward}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Tag size={11} />
                          {issue.category}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={11} />
                          {timeAgo(issue.createdAt)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <UserIcon size={11} />
                          {reportedName(issue)}
                        </span>
                      </div>

                      {issue.resolutionNote && (
                        <div className="mt-4 rounded-xl border border-lime-400/15 bg-lime-400/[0.045] px-3.5 py-3">
                          <p className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-lime-400">
                            <MessageSquare size={11} />
                            Resolution note
                          </p>
                          <p className="mt-1.5 text-[12px] leading-relaxed text-mist-300">
                            {issue.resolutionNote}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-none items-center justify-between gap-3 border-t border-white/[0.06] pt-3 md:w-[132px] md:flex-col md:items-end md:border-t-0 md:pt-0">
                      <button
                        type="button"
                        onClick={() => handleUpvote(issue._id)}
                        disabled={!canUpvote}
                        aria-pressed={upvoted}
                        title={canUpvote ? 'Upvote this issue' : 'Only citizens can upvote'}
                        className={cx(
                          'flex h-9 items-center gap-2 rounded-full border px-3.5 font-mono text-[11px] transition-all duration-200',
                          upvoted
                            ? 'border-lime-400/40 bg-lime-400/10 text-lime-300'
                            : 'border-white/[0.1] bg-white/[0.03] text-mist-300 hover:border-lime-400/30 hover:text-lime-300',
                          !canUpvote && 'cursor-not-allowed opacity-60'
                        )}
                      >
                        <ThumbsUp
                          size={13}
                          strokeWidth={1.9}
                          className={upvoted ? 'fill-lime-400/30' : ''}
                        />
                        {issue.upvotes?.length || 0}
                      </button>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
                        {upvoted ? 'You upvoted' : 'Help escalate'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}

          {!loading && issues.length === 0 && (
            <EmptyState
              icon={Inbox}
              title="No issues in this view"
              description="Try widening your filters, or be the first to put your street on the record."
              action={
                <PremiumButton iconLeft={Plus} onClick={scrollToComposer}>
                  Report the first issue
                </PremiumButton>
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}
