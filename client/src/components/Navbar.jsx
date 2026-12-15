import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Menu, X, LayoutGrid, ShieldCheck, Gauge, ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo, LogoMark, RoleBadge, Avatar, cx } from '@/components/ui';

const NAV_ITEMS = [
  { to: '/', label: 'My city', icon: LayoutGrid, roles: ['citizen', 'admin'] },
  { to: '/official', label: 'Ward desk', icon: ShieldCheck, roles: ['official', 'admin'] },
  { to: '/admin', label: 'Command', icon: Gauge, roles: ['admin'] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const home = user.role === 'official' ? '/official' : '/';
  const close = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <nav className="nav-glass mx-auto flex h-16 max-w-[1240px] items-center gap-1 px-3 md:px-4">
        <Link to={home} onClick={close} className="flex flex-none items-center" aria-label="WardPulse home">
          <Logo />
        </Link>

        <span className="mx-3 hidden h-6 w-px bg-white/[0.08] lg:block" />

        <div className="hidden items-center gap-1 md:ml-3 md:flex">
          {items.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={cx('nav-link', active && 'nav-link-active')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={13} strokeWidth={1.9} />
                {label}
              </Link>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 lg:flex">
            <span className="dot-live" />
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-400">
              Live
            </span>
          </span>

          <span className="hidden h-6 w-px bg-white/[0.08] sm:block" />

          <div className="hidden items-center gap-2.5 sm:flex">
            <Avatar name={user.name} size="md" />
            <div className="hidden flex-col leading-tight xl:flex">
              <span className="max-w-[140px] truncate text-[12px] font-semibold text-cream">
                {user.name}
              </span>
              <span className="mt-1 flex items-center gap-2">
                <RoleBadge role={user.role} />
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-mist-500">
                  {user.ward}
                </span>
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.09] bg-white/[0.03] text-mist-400 transition-colors hover:border-coral-500/30 hover:bg-coral-500/10 hover:text-coral-300"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={15} strokeWidth={1.9} />
          </button>

          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.09] bg-white/[0.03] text-cream md:hidden"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="panel mx-auto mt-2 max-w-[1240px] p-3 md:hidden">
          <div className="mb-2 flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3">
            <LogoMark />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-cream">{user.name}</p>
              <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-mist-500">
                {user.email}
              </p>
            </div>
            <RoleBadge role={user.role} className="ml-auto" />
          </div>

          <div className="space-y-1">
            {items.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={close}
                  className={cx(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                    active
                      ? 'bg-lime-400/10 text-lime-300'
                      : 'text-mist-300 hover:bg-white/[0.04] hover:text-cream'
                  )}
                >
                  <Icon size={15} strokeWidth={1.9} />
                  {label}
                  {!active && <ArrowUpRight size={13} className="ml-auto text-mist-600" />}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 border-t border-white/[0.07] pt-3">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-coral-300 transition-colors hover:bg-coral-500/10"
            >
              <LogOut size={15} strokeWidth={1.9} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
