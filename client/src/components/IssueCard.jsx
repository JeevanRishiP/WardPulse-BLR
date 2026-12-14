export function IssueCard({ issue, onUpdate, onUpvote, isMine, showActions = false }) {
  const statusColor = {
    Open: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  }[issue.status] || 'bg-slate-700/10 text-slate-400 border-slate-700/30';

  const assignedName = issue.assignedTo
    ? typeof issue.assignedTo === 'object'
      ? issue.assignedTo.name
      : 'Assigned'
    : 'Unassigned';
  const reportedName = issue.reportedBy
    ? typeof issue.reportedBy === 'object'
      ? issue.reportedBy.name
      : 'A citizen'
    : 'A citizen';

  return (
    <div className="card">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-semibold text-slate-100">{issue.title}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-tighter ${statusColor}`}>
              {issue.status}
            </span>
          </div>
          <p className="text-sm text-slate-400 mb-2 line-clamp-2">{issue.description}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" 
                style={{ backgroundColor: issue.severity === 'High' ? '#f43f5e' : issue.severity === 'Medium' ? '#f59e0b' : '#22c55e' }} />
              {issue.severity}
            </span>
            <span className="flex items-center gap-1">• {issue.ward}</span>
            <span className="flex items-center gap-1">• {issue.landmark}</span>
            <span className="flex items-center gap-1">• {issue.category}</span>
          </div>
          {issue.assignedTo && (
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <span>Assigned to:</span> <span className="text-slate-200 font-medium">{assignedName}</span>
            </div>
          )}
          {issue.resolutionNote && (
            <div className="mb-3 p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <div className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Resolution note</div>
              <p className="text-sm text-slate-300">{issue.resolutionNote}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-right">
            <div className="text-[10px] font-semibold text-slate-500 uppercase">Upvotes</div>
            <div className="font-mono font-bold text-brand-500">{issue.upvotes?.length ?? 0}</div>
          </div>
          {showActions && (
            <button
              onClick={onUpvote}
              className="w-full py-1.5 rounded-lg border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold hover:bg-brand-500/20 transition-colors"
            >
              ↑ Upvote
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
