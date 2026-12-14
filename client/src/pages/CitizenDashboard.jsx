import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { Plus, Filter, ThumbsUp, MapPin, Clock, MessageSquare, User as UserIcon } from 'lucide-react';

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
  Open: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
}[s] || 'bg-slate-700/10 text-slate-400 border-slate-700/30');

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

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Civic Issues</h1>
        <p className="text-sm text-slate-400">
          Report and track civic issues across Bengaluru wards
        </p>
      </header>

      <div className="card">
        <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <Plus size={18} strokeWidth={2} /> Report a civic issue
        </h3>
        <form onSubmit={handleReport} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="col-span-2 md:col-span-1">
            <label className="label">Title</label>
            <input
              className="input"
              name="title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input"
              name="category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Ward</label>
            <select
              className="input"
              name="ward"
              required
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
            >
              {WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="label">Landmark</label>
            <input
              className="input"
              name="landmark"
              required
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Severity</label>
            <select
              className="input"
              name="severity"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-3">
            <label className="label">Description</label>
            <textarea
              className="input"
              name="description"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="col-span-3">
            <button className="btn-primary" disabled={submitting}>
              {submitting ? 'Reporting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Filter size={16} strokeWidth={2} className="text-brand-400" />
            <span className="font-semibold text-slate-200">Filter feed</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              className="input input-sm"
              value={filters.ward}
              onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
            >
              <option value="">All Wards</option>
              {WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
            <select
              className="input input-sm"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select
              className="input input-sm"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button onClick={fetchIssues} className="btn-outline px-3">
              Apply
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800">
              <tr>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Issue
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Ward
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Category
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Severity
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Status
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-400">
                  Assigned
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-400">
                  Upvotes
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-400">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr
                  key={issue._id}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3">
                    <div className="font-medium text-slate-200">{issue.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {issue.landmark}
                    </div>
                  </td>
                  <td className="py-3 text-slate-300">{issue.ward}</td>
                  <td className="py-3 text-slate-300">{issue.category}</td>
                  <td className="py-3 text-slate-300">{issue.severity}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusStyle(issue.status)}`}>
                      {issue.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300">
                    {issue.assignedTo
                      ? typeof issue.assignedTo === 'object'
                        ? issue.assignedTo.name
                        : 'Assigned'
                      : '—'}
                  </td>
                  <td className="py-3 text-right font-mono text-brand-400">
                    {issue.upvotes?.length || 0}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleUpvote(issue._id)}
                      className="flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:text-brand-300"
                    >
                      <ThumbsUp size={14} strokeWidth={2} />
                      {userUpvoted(issue) ? 'Undo' : 'Upvote'}
                    </button>
                  </td>
                </tr>
              ))}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No issues found.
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
