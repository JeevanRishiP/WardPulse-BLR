import { Plus, Mail, Lock, User as UserIcon, ShieldAlert, Rocket, AlertCircle } from 'lucide-react';

export function PremiumButton({ children, variant = 'emerald', className = '', disabled = false, onClick, type = 'button', iconLeft, iconRight, size = 'md' }) {
  const variants = {
    emerald: 'btn-emerald',
    amber: 'btn-amber',
    rose: 'btn-rose',
    blue: 'btn-blue',
    ghost: 'btn-ghost',
    outline: 'btn-outline-premium',
  };
  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${variants[variant]} ${sizes[size]} ${className}`}
    >
      {iconLeft && <iconLeft.component className={`w-4 h-4 ${iconLeft.className ?? ''}`} />}
      {children}
      {iconRight && <iconRight.component className={`w-4 h-4 ${iconRight.className ?? ''}`} />}
    </button>
  );
}

export function PremiumInput({ label, icon: Icon, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="label-premium">{label}</label>}
      <div className="relative">
        {Icon && <Icon className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />}
        <input className={`input-premium pl-10 pr-4`} {...props} />
      </div>
    </div>
  );
}

export function PremiumCard({ children, className = '', interactive = false, hover = false }) {
  return (
    <div className={`glass-card ${interactive ? 'glass-card-interactive' : ''} ${hover ? 'hover:-translate-y-1 cursor-pointer' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function PremiumBadge({ type, children }) {
  const styles = {
    Open: 'badge-open',
    'In Progress': 'badge-inprogress',
    Resolved: 'badge-resolved',
    Low: 'badge-low',
    Medium: 'badge-medium',
    High: 'badge-high',
  };
  return <span className={styles[type]}>{children}</span>;
}

export function RoleBadge({ role, className = '' }) {
  const styles = {
    citizen: 'role-citizen',
    official: 'role-official',
    admin: 'role-admin',
  };
  return <span className={`${styles[role]} ${className}`}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>;
}

export function StatCard({ label, value, icon: Icon, color = 'text-emerald-400', trend, trendLabel }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-2xl bg-slate-800/50 flex items-center justify-center text-slate-300">
          <Icon size={20} strokeWidth={2} />
        </div>
        {trend && (
          <div className={`text-xs font-semibold px-2 py-1 rounded-lg ${trend > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="stat-number">{value}</div>
      <div className="stat-label">{label}</div>
      {trendLabel && <p className="text-[10px] text-slate-500 mt-1">{trendLabel}</p>}
    </div>
  );
}
