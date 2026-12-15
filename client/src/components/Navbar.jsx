import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, User as UserIcon, Menu } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ROLE_LABEL = { citizen: 'Citizen', official: 'Ward Official', admin: 'Admin' };
const ROLE_COLOR = {
  citizen: 'bg-blue-500/10 text-blue-300 border-blue-500/20 shadow-glow-emerald/10',
  official: 'bg-amber-500/10 text-amber-300 border-amber-500/20 shadow-glow-amber/10',
  admin: 'bg-rose-500/10 text-rose-300 border-rose-500/20 shadow-glow-rose/10',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!user) return null;

  return (
    <nav className="navbar-glass">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-glow-emerald/40 group-hover:scale-105 transition-transform duration-300">
            <Building2 size={22} strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xl tracking-tight text-white">WardPulse</span>
            <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">Bengaluru Civic Platform</span>
          </div>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* User profile section (desktop) */}
          <div className="hidden md:flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-100">{user.name}</span>
              <span className={`px-2 py-0.5 rounded-xl text-[10px] font-bold border ${ROLE_COLOR[user.role]}`}>
                {ROLE_LABEL[user.role]}
              </span>
            </div>
            <span className="text-[10px] text-slate-500 flex items-center gap-1">
              <Building2 size={11} fill="none" stroke="currentColor" strokeWidth={1.5} />
              {user.ward}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl border border-slate-700 bg-slate-900/50 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:border-slate-500 hover:text-white transition-all duration-200"
            >
              <LogOut size={16} strokeWidth={2} />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-2xl border border-slate-700 bg-slate-900/50 text-slate-300 hover:bg-slate-800 transition-colors"
        >
          <Menu size={20} strokeWidth={2} />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-800/50 bg-slate-900/90 backdrop-blur-xl p-4">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-800/50">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <UserIcon size={18} strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">{user.name}</p>
              <p className="text-[10px] text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-700 bg-slate-800/50 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-200"
          >
            <LogOut size={18} strokeWidth={2} />
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
