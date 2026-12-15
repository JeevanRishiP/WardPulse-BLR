import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { Mail, Lock, User as UserIcon, ShieldAlert, Rocket, ArrowRight, GitBranch } from 'lucide-react';
import { PremiumButton, PremiumInput, PremiumCard } from '@/components/ui';

const DEMOS = [
  { email: 'citizen@wardpulse.blr', label: 'Demo Citizen', icon: UserIcon, desc: 'Report issues as a citizen' },
  { email: 'official@wardpulse.blr', label: 'Demo Ward Official', icon: ShieldAlert, desc: 'Manage ward assignments' },
  { email: 'admin@wardpulse.blr', label: 'Demo Admin', icon: UserIcon, desc: 'Platform oversight & RBAC' },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const handleDemo = async (email) => {
    setLoading(true);
    try {
      const { token, user } = await api.post('/auth/login', { email, password: 'Demo@123' });
      login(token, user);
      show(`Welcome back, ${user.name}`, 'success');
      navigate(user.role === 'admin' ? '/admin' : user.role === 'official' ? '/official' : '/');
    } catch (err) {
      show(err.message || 'Demo login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const { token, user } = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });
        login(token, user);
        show(`Welcome back, ${user.name}`, 'success');
        navigate(user.role === 'admin' ? '/admin' : user.role === 'official' ? '/official' : '/');
      } else {
        const { token, user } = await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password,
        });
        login(token, user);
        show('Account created successfully', 'success');
        navigate('/');
      }
    } catch (err) {
      show(err.message || 'Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
      {/* Background glow blobs */}
      <div className="blob blob-emerald top-[-10%] left-[-10%] animate-blob" style={{ animationDuration: '14s' }}></div>
      <div className="blob blob-amber top-[20%] right-[-10%] animate-blob" style={{ animationDuration: '18s', animationDelay: '-4s' }}></div>
      <div className="blob blob-rose bottom-[-10%] left-[20%] animate-blob" style={{ animationDuration: '16s', animationDelay: '-2s' }}></div>

      <div className="relative z-10 max-w-md w-full">
        <PremiumCard className="p-8 md:p-10 border-slate-700/60 shadow-2xl animate-in slide-up duration-500">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white mx-auto mb-4 shadow-glow-emerald/50">
              <Rocket size={26} strokeWidth={2} />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              {mode === 'login' ? 'Sign in to report and track civic issues' : 'Join WardPulse BLR to improve Bengaluru'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <PremiumInput
                label="Full name"
                icon={<UserIcon size={18} className="text-slate-500" />}
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            )}
            <PremiumInput
              label="Email address"
              icon={<Mail size={18} className="text-slate-500" />}
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <PremiumInput
              label="Password"
              icon={<Lock size={18} className="text-slate-500" />}
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <PremiumButton
              variant="emerald"
              className="w-full py-4 text-base"
              disabled={loading}
              onClick={handleSubmit}
              iconRight={{ component: ArrowRight, className: 'ml-1' }}
            >
              {loading ? 'Processing...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </PremiumButton>
          </form>

          <p className="text-center text-xs text-slate-500 mt-8">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            {' '}
            <button
              onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
              className="text-emerald-400 font-semibold hover:text-emerald-300 underline-offset-4 hover:underline ml-1 transition-colors"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>

          <div className="mt-10 border-t border-slate-800/50 pt-8">
            <p className="text-[10px] font-semibold text-slate-500 uppercase mb-6 tracking-wider text-center">
              One-click demo access
            </p>
            <div className="space-y-3">
              {DEMOS.map((demo) => (
                <PremiumButton
                  key={demo.email}
                  variant="outline"
                  className="w-full py-3.5 text-xs justify-start gap-3 border-slate-700 hover:border-emerald-500/50 hover:text-emerald-300 hover:bg-emerald-500/5"
                  disabled={loading}
                  onClick={() => handleDemo(demo.email)}
                  iconLeft={{ component: demo.icon, className: 'text-slate-400' }}
                >
                  <div>
                    <div className="font-semibold text-slate-200">{demo.label}</div>
                    <div className="text-[10px] text-slate-500">{demo.desc}</div>
                  </div>
                  <div className="ml-auto text-[10px] text-slate-500 font-mono">Demo@123</div>
                </PremiumButton>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 text-center mt-6">
              All demo accounts share password{' '}
              <span className="text-slate-300 font-mono bg-slate-800 px-2 py-0.5 rounded">Demo@123</span>
            </p>
          </div>
        </PremiumCard>
      </div>
    </div>
  );
}
