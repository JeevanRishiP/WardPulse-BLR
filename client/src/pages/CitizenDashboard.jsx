import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { Plus, Filter, ThumbsUp, MapPin, Clock, MessageSquare, User as UserIcon, RefreshCw, ArrowRight } from 'lucide-react';
import { PremiumButton, PremiumCard, PremiumBadge, PremiumInput } from '@/components/ui';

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

const statusStyle = (s) => ({
  Open: 'badge-open',
  'In Progress': 'badge-inprogress',
  Resolved: 'badge-resolved',
}[s] || 'badge-open');

const severityColor = (s) => ({
  Low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  High: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
}[s] || 'text-amber-400');

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ ward: '', status: '', category: '' });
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
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.ward) params.set('ward', filters.ward);
      if (filters.status) params.set('status', filters.status);
      if (filters.category) params.set('category', filters.category);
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
    setSubmitting(true);
    try {
      await api.post('/issues', form);
      show('Issue reported successfully', 'success');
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
      setIssues((prev) =>
        prev.map((i) => (i._id === id ? updated : i))
      );
    } catch (e) {
      show(e.message || 'Upvote failed', 'error');
    }
  };

  const userUpvoted = (issue) =>
    (issue.upvotes || []).some(
      (u) => (typeof u === 'object' ? u._id : u) === user._id
    );

  const reportedName = (issue) =>
    issue.reportedBy && typeof issue.reportedBy === 'object'
      ? issue.reportedBy.name
      : 'A citizen';
  const assignedName = (issue) =>
    issue.assignedTo && typeof issue.assignedTo === 'object'
      ? issue.assignedTo.name
      : 'Unassigned';

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-up duration-500">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Civic Issues</h1>
          <p className="text-slate-400 text-sm mt-1">
            Report and track civic issues across Bengaluru wards
          </p>
        </div>
        <PremiumButton
          variant="emerald"
          iconLeft={{ component: Plus, className: '' }}
          onClick={() => {}}
        >
          New Report
        </PremiumButton>
      </header>

      {/* Report Form */}
      <PremiumCard className="animate-in slide-up duration-500 delay-100">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Plus size={18} strokeWidth={2} />
          </div>
          <h3 className="font-semibold text-slate-200">Report a civic issue</h3>
        </div>
        <form onSubmit={handleReport} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="col-span-2 md:col-span-1">
            <PremiumInput
              label="Title"
              placeholder="e.g. Large pothole on 8th Main Road"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <PremiumInput
              label="Category"
              placeholder="Select category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </PremiumInput>
          </div>
          <div>
            <PremiumInput
              label="Ward"
              placeholder="Select ward"
              required
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
            >
              {WARDS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </PremiumInput>
          </div>
          <div className="col-span-2 md:col-span-1">
            <PremiumInput
              label="Landmark"
              placeholder="e.g. Near BDA Complex"
              required
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </div>
          <div>
            <PremiumInput
              label="Severity"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </PremiumInput>
          </div>
          <div className="col-span-3">
            <PremiumInput
              label="Description"
              placeholder="Describe the issue in detail"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="col-span-3 flex items-end">
            <PremiumButton
              variant="emerald"
              className="w-full py-4"
              disabled={submitting}
              iconRight={{ component: ArrowRight, className: 'ml-2' }}
            >
              {submitting ? 'Reporting...' : 'Submit Report'}
            </PremiumButton>
          </div>
        </form>
      </PremiumCard>

      {/* Filters + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter sidebar */}
        <div className="lg:col-span-3 hidden lg:flex flex-col gap-4">
          <PremiumCard className="p-5">
            <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Filter size={16} strokeWidth={2} className="text-emerald-400" />
              Filter feed
            </h3>
            <div className="space-y-3">
              <div>
                <label className="label-premium">Ward</label>
                <select
                  className="input-premium py-2.5"
                  value={filters.ward}
                  onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
                >
                  <option value="">All Wards</option>
                  {WARDS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-premium">Status</label>
                <select
                  className="input-premium py-2.5"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label className="label-premium">Category</label>
                <select
                  className="input-premium py-2.5"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <PremiumButton
              variant="outline"
              className="w-full py-3"
              onClick={fetchIssues}
              iconLeft={{ component: RefreshCw, className: '' }}
            >
              Apply filters
            </PremiumButton>
          </PremiumCard>
        </div>

        {/* Issue feed */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">Issues feed</span>
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {issues.length} issues
            </span>
          </div>

          <div className="space-y-3">
            {issues.map((issue) => (
              <div
                key={issue._id}
                className="glass-card-interactive animate-in fade-in duration-300"
                style={{ animationDelay: `${issues.indexOf(issue) * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="font-semibold text-slate-100 text-sm">{issue.title}</span>
                      <PremiumBadge type={issue.status} />
                    </div>
                    <p className="text-sm text-slate-400 mb-3 line-clamp-2">{issue.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3">
                      <span className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border ${severityColor(issue.severity)}`}>
                        {issue.severity}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} strokeWidth={2} />
                        {issue.ward}
                      </span>
                      <span className="flex items-center gap-1">
                        <UserIcon size={12} strokeWidth={2} />
                        {issue.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} strokeWidth={2} />
                        {reportedName(issue)}
                      </span>
                    </div>
                    {issue.assignedTo && (
                      <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <UserIcon size={12} strokeWidth={2} className="text-emerald-400" />
                        </span>
                        <span className="text-slate-300 font-medium">Assigned to {assignedName(issue)}</span>
                        {issue.resolutionNote && (
                          <span className="text-emerald-400">• Resolved</span>
                        )}
                      </div>
                    )}
                    {issue.resolutionNote && (
                      <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-800 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MessageSquare size={14} strokeWidth={2} className="text-emerald-400" />
                          <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Resolution note</span>
                        </div>
                        <p className="text-sm text-slate-300">{issue.resolutionNote}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-3 lg:min-w-[200px]">
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-slate-500 uppercase mb-1">Community upvotes</div>
                      <div className="text-2xl font-mono font-bold text-emerald-400">
                        {issue.upvotes?.length || 0}
                      </div>
                    </div>
                    <PremiumButton
                      variant="outline"
                      className="w-full py-2.5 text-xs border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 hover:border-emerald-400"
                      onClick={() => handleUpvote(issue._id)}
                    >
                      <ThumbsUp size={16} strokeWidth={2} className={userUpvoted(issue) ? 'text-emerald-400' : ''} />
                      {userUpvoted(issue) ? 'Upvoted' : 'Upvote'}
                    </PremiumButton>
                  </div>
                </div>
              </div>
            ))}
            {issues.length === 0 && (
              <div className="glass-card p-12 text-center animate-in fade-in duration-500">
                <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-500 mx-auto mb-4">
                  <MapPin size={24} strokeWidth={2} />
                </div>
                <h3 className="text-lg font-semibold text-slate-200 mb-2">No issues found</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Try adjusting your filters or be the first to report a civic issue in your ward.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
