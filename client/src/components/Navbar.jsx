import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, ShieldAlert, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ROLE_LABEL = { citizen: 'Citizen', official: 'Ward Official', admin: 'Admin' };
const ROLE_COLOR = {
  citizen: 'bg-blue-500 text-blue-100 border-blue-600/30',
  official: 'bg-amber-500 text-amber-100 border-amber-600/30',
  admin: 'bg-rose-500 text-rose-100 border-rose-600/30',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
            <Building2 size={20} strokeWidth={2} />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">
            WardPulse <span className="text-brand-500">BLR</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end text-right gap-1">
            <span className="text-sm font-semibold text-white">{user.name}</span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Building2 size={12} fill="none" stroke="currentColor" strokeWidth={1.5} />
              {user.ward}
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-tighter border ${
              ROLE_COLOR[user.role]
            }`}
          >
            {ROLE_LABEL[user.role]}
          </span>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <LogOut size={16} strokeWidth={2} />
            <span className="hidden md:inline">Sign out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
