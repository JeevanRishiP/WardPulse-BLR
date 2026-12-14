import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import { Mail, Lock, User as UserIcon, ShieldAlert, Rocket, AlertCircle } from 'lucide-react';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const handleDemo = async (email, password) => {
    setLoading(true);
    try {
      const { token, user } = await api.post('/auth/login', { email, password });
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
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-500 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-brand-500/20">
            <Rocket size={22} strokeWidth={2} />
          </div>
          <h2 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Report, track & resolve civic issues in Bengaluru
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label className="label">Full name</label>
              <input
                className="input"
                name="name"
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          )}
          <div className="relative">
            <label className="label">Email</label>
            <Mail size={18} className="absolute left-3 top-2.5 text-slate-500" />
            <input
              className="input pl-10"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="relative">
            <label className="label">Password</label>
            <Lock size={18} className="absolute left-3 top-2.5 text-slate-500" />
            <input
              className="input pl-10"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Processing...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          {mode === 'login' ?
            "Don't have an account?" :
            'Already have an account?'}
          {' '}
          <button
            onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
            className="text-brand-400 font-semibold hover:underline ml-1"
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>

        <div className="mt-8 border-t border-slate-800 pt-6">
          <p className="text-[10px] font-semibold text-slate-500 uppercase mb-4 tracking-wider">
            One-click demo login
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDemo('citizen@wardpulse.blr', 'Demo@123')}
              className="btn btn-outline py-2 text-xs"
              disabled={loading}
            >
              <UserIcon size={14} className="mr-1" /> Citizen
            </button>
            <button
              onClick={() => handleDemo('official@wardpulse.blr', 'Demo@123')}
              className="btn btn-outline py-2 text-xs"
              disabled={loading}
            >
              <ShieldAlert size={14} className="mr-1" /> Official
            </button>
            <button
              onClick={() => handleDemo('admin@wardpulse.blr', 'Demo@123')}
              className="btn btn-outline py-2 text-xs"
              disabled={loading}
            >
              <UserIcon size={14} className="mr-1" /> Admin
            </button>
          </div>
          <p className="text-[10px] text-slate-500 text-center mt-3">
            All demo accounts use password <span className="text-slate-300 font-mono">Demo@123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
