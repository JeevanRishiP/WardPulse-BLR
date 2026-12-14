import { StatusBadge } from '@/components/StatusBadge';

export function RoleBadge({ role }) {
  const color = {
    citizen: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    official: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    admin: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  }[role] || 'bg-slate-700/10 text-slate-400 border-slate-700/30';
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-tighter ${color}`}>
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  );
}

export function StatusBadge({ status }) {
  const style = {
    Open: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  }[status] || 'bg-slate-700/10 text-slate-400 border-slate-700/30';
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-tighter ${style}`}>
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const style = {
    Low: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    Medium: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    High: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  }[severity] || 'bg-slate-700/10 text-slate-400 border-slate-700/30';
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-tighter ${style}`}>
      {severity}
    </span>
  );
}
