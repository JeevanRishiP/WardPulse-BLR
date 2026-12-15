import { Loader2 } from 'lucide-react';

export const cx = (...classes) => classes.filter(Boolean).join(' ');

function renderIcon(icon, props = {}) {
  if (!icon) return null;
  if (icon.component) {
    const Icon = icon.component;
    return <Icon {...props} className={cx(props.className, icon.className)} />;
  }
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    const Icon = icon;
    return <Icon {...props} />;
  }
  return icon;
}

/* ------------------------------------------------------------------ */
/*  Brand                                                              */
/* ------------------------------------------------------------------ */

export function LogoMark({ large = false, className = '' }) {
  return (
    <span className={cx('logo-mark', large && 'logo-mark-lg', className)} aria-hidden="true">
      <svg
        width={large ? 30 : 23}
        height={large ? 30 : 23}
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M4.5 21.5h4.2l2.6-6.4 3.8 10.4 4-15.5 2.6 11.5h5.8"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ large = false, tag = true, className = '' }) {
  return (
    <span className={cx('flex items-center gap-3', className)}>
      <LogoMark large={large} />
      <span className="flex flex-col justify-center">
        <span
          className={cx(
            'font-semibold leading-none tracking-[-0.03em] text-cream',
            large ? 'text-[22px]' : 'text-[17px]'
          )}
        >
          WardPulse<span className="text-lime-400">.</span>
        </span>
        {tag && (
          <span
            className={cx(
              'eyebrow mt-1 leading-none text-mist-500',
              large ? 'text-[9px]' : 'text-[8px]'
            )}
          >
            Bengaluru
          </span>
        )}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

const BUTTON_VARIANTS = {
  primary: 'btn-primary',
  lime: 'btn-primary',
  emerald: 'btn-primary',
  dark: 'btn-dark',
  secondary: 'btn-dark',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  rose: 'btn-danger',
  amber: 'btn-primary',
  blue: 'btn-dark',
};

export function PremiumButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  iconLeft,
  iconRight,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        'btn',
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
        size === 'sm' && 'btn-sm',
        size === 'lg' && 'btn-lg',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : (
        renderIcon(iconLeft, { size: 15, strokeWidth: 2 })
      )}
      {children}
      {!loading && renderIcon(iconRight, { size: 15, strokeWidth: 2 })}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Inputs                                                             */
/* ------------------------------------------------------------------ */

export function PremiumInput({
  label,
  icon,
  trailing,
  hint,
  error,
  className = '',
  inputClassName = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && <label className="label-premium">{label}</label>}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500">
            {icon}
          </span>
        )}
        <input
          className={cx('input-premium', icon && 'pl-10', trailing && 'pr-11', inputClassName)}
          {...props}
        />
        {trailing && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</span>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-[11px] text-coral-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] text-mist-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function PremiumSelect({ label, className = '', children, ...props }) {
  return (
    <div className={className}>
      {label && <label className="label-premium">{label}</label>}
      <select className="input-premium" {...props}>
        {children}
      </select>
    </div>
  );
}

export function PremiumTextarea({ label, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="label-premium">{label}</label>}
      <textarea className="input-premium" {...props} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Surfaces                                                           */
/* ------------------------------------------------------------------ */

export function PremiumCard({
  children,
  className = '',
  interactive = false,
  hover = false,
  inverse = false,
  ...props
}) {
  return (
    <div
      className={cx(
        inverse ? 'panel panel-inverse' : 'panel',
        (interactive || hover) && 'panel-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Divider({ className = '' }) {
  return <div className={cx('hairline', className)} />;
}

/* ------------------------------------------------------------------ */
/*  Badges                                                             */
/* ------------------------------------------------------------------ */

const BADGE_STYLES = {
  Open: 'badge-open',
  'In Progress': 'badge-inprogress',
  Resolved: 'badge-resolved',
  Low: 'badge-low',
  Medium: 'badge-medium',
  High: 'badge-high',
};

export function PremiumBadge({ type, children, className = '' }) {
  const label = children ?? type;
  return (
    <span className={cx('badge-premium', BADGE_STYLES[type] || 'badge-neutral', className)}>
      {label}
    </span>
  );
}

export function RoleBadge({ role, className = '' }) {
  const styles = {
    citizen: 'role-citizen',
    official: 'role-official',
    admin: 'role-admin',
  };
  return (
    <span className={cx('role-badge', styles[role] || styles.citizen, className)}>
      {role === 'official' ? 'Official' : role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Data display                                                       */
/* ------------------------------------------------------------------ */

export function StatCard({
  label,
  value,
  icon,
  hint,
  delta,
  inverse = false,
  className = '',
}) {
  return (
    <div
      className={cx(
        inverse ? 'panel panel-inverse' : 'panel panel-hover',
        'p-5 md:p-6',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">{label}</p>
        {icon && (
          <span
            className={cx(
              'grid h-8 w-8 flex-none place-items-center rounded-full border',
              inverse
                ? 'border-ink-950/15 bg-ink-950/[0.06] text-ink-950'
                : 'border-white/10 bg-white/[0.04] text-lime-400'
            )}
          >
            {renderIcon(icon, { size: 14, strokeWidth: 1.8 })}
          </span>
        )}
      </div>
      <div className="mt-6 flex items-end gap-2">
        <span className="stat-number">{value}</span>
        {delta && (
          <span
            className={cx(
              'mb-1.5 font-mono text-[10px] font-medium',
              inverse ? 'text-ink-950/60' : 'text-lime-400'
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {hint && (
        <p
          className={cx(
            'mt-2 text-[11px] leading-snug',
            inverse ? 'text-ink-950/55' : 'text-mist-500'
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

export function Progress({ value, tone = 'lime', className = '' }) {
  const toneClass = tone === 'coral' ? 'bar-fill-coral' : tone === 'sand' ? 'bar-fill-sand' : '';
  return (
    <div className={cx('bar-track', className)}>
      <div
        className={cx('bar-fill', toneClass)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Avatar({ name = '', size = 'md', className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const sizes = {
    sm: 'h-7 w-7 text-[9px]',
    md: 'h-9 w-9 text-[10px]',
    lg: 'h-11 w-11 text-[12px]',
  };
  return (
    <span
      className={cx(
        'grid flex-none place-items-center rounded-full border border-lime-400/20 bg-lime-400/10 font-mono font-semibold text-lime-300',
        sizes[size] || sizes.md,
        className
      )}
      aria-hidden="true"
    >
      {initials || 'WP'}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 px-6 py-14 text-center',
        className
      )}
    >
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-mist-400">
          <Icon size={20} strokeWidth={1.6} />
        </span>
      )}
      <h3 className="mt-4 text-[15px] font-semibold text-cream">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-mist-500">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Kbd({ children }) {
  return (
    <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-mist-400">
      {children}
    </kbd>
  );
}
