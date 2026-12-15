import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/api';
import {
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Gauge,
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { PremiumButton, PremiumInput, Logo } from '@/components/ui';

const DEMOS = [
  {
    email: 'citizen@wardpulse.blr',
    label: 'Citizen',
    desc: 'Report and upvote local issues',
    icon: UserIcon,
  },
  {
    email: 'official@wardpulse.blr',
    label: 'Ward official',
    desc: 'Work the assigned queue',
    icon: ShieldCheck,
  },
  {
    email: 'admin@wardpulse.blr',
    label: 'Administrator',
    desc: 'Command centre and RBAC',
    icon: Gauge,
  },
];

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

function AuthAtmosphere() {
  return (
    <>
      <div className="app-bg" aria-hidden="true">
        <span className="orb orb-moss -left-52 top-[-12rem] h-[620px] w-[620px]" />
        <span className="orb orb-lime right-[-8rem] top-[18%] h-[460px] w-[460px]" />
        <span className="orb orb-sand bottom-[-14rem] left-[18%] h-[480px] w-[480px]" />
      </div>
      <div className="app-grid" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { login, user } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const goToDashboard = (role) => {
    navigate(role === 'admin' ? '/admin' : role === 'official' ? '/official' : '/');
  };

  const handleDemo = async (email) => {
    setDemoLoading(email);
    try {
      const { token, user: authUser } = await api.post('/auth/login', {
        email,
        password: 'Demo@123',
      });
      login(token, authUser);
      show(`Welcome, ${authUser.name}`, 'success');
      goToDashboard(authUser.role);
    } catch (err) {
      show(err.message || 'Demo login failed', 'error');
    } finally {
      setDemoLoading(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const { token, user: authUser } = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });
        login(token, authUser);
        show(`Welcome back, ${authUser.name}`, 'success');
        goToDashboard(authUser.role);
      } else {
        const { token, user: authUser } = await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password,
        });
        login(token, authUser);
        show('Account created — welcome to the pulse', 'success');
        goToDashboard(authUser.role);
      }
    } catch (err) {
      show(err.message || 'Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : user.role === 'official' ? '/official' : '/'}
        replace
      />
    );
  }

  const switchMode = (next) => {
    setMode(next);
    setShowPassword(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AuthAtmosphere />

      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-[1480px] desk:grid-cols-[1.05fr_0.95fr]">
        {/* ---------------- Editorial panel ---------------- */}
        <section className="relative hidden flex-col justify-between overflow-hidden px-8 py-8 desk:flex xl:px-16 xl:py-12">
          <div className="pointer-events-none absolute inset-0 grid-fade opacity-70" aria-hidden="true" />

          <div
            className="pointer-events-none absolute -right-40 top-1/2 hidden h-[540px] w-[540px] -translate-y-1/2 rounded-full border border-white/[0.055] xl:block"
            aria-hidden="true"
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400 shadow-[0_0_20px_4px_rgba(201,242,106,0.35)]" />
            <span className="absolute inset-16 rounded-full border border-white/[0.04]" />
            <span className="absolute inset-36 rounded-full border border-dashed border-white/[0.05]" />
          </div>

          <div className="relative">
            <Logo large />
          </div>

          <div className="relative max-w-[560px] animate-in">
            <p className="eyebrow flex items-center gap-2.5">
              <span className="dot-live" />
              Bengaluru civic intelligence
            </p>

            <h1 className="display mt-7 text-[54px] leading-[0.91] xl:text-[80px]">
              The city
              <br />
              speaks.
              <span className="mt-1 block italic text-lime-400">We listen.</span>
            </h1>

            <p className="mt-7 max-w-[430px] text-[13.5px] leading-relaxed text-mist-400">
              Potholes, dry taps, dark streets, dying lakes. WardPulse turns everyday civic
              friction into tracked, assigned and time-stamped action across eight Bengaluru
              wards.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="chip pointer-events-none cursor-default">
                <Sparkles size={12} className="text-lime-400" />
                Report in 30 seconds
              </span>
              <span className="chip pointer-events-none cursor-default">
                <ShieldCheck size={12} className="text-lime-400" />
                Role-based access
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
              {[
                ['08', 'Wards mapped'],
                ['05', 'Issue categories'],
                ['03', 'Access roles'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-[32px] leading-none text-cream">
                    {value}
                    <span className="text-lime-400">.</span>
                  </p>
                  <p className="mt-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-mist-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="marquee mt-7">
              <div className="marquee-track">
                {[...WARDS, ...WARDS].map((ward, index) => (
                  <span
                    key={`${ward}-${index}`}
                    className="flex items-center gap-3 pr-8 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mist-500"
                  >
                    <span className="h-1 w-1 rounded-full bg-lime-400/60" />
                    {ward}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Auth panel ---------------- */}
        <section className="flex items-center justify-center px-4 py-6 md:px-8 md:py-8">
          <div className="w-full max-w-[430px]">
            <div className="mb-6 desk:hidden">
              <div className="flex items-center justify-between">
                <Logo />
                <span className="badge-premium badge-neutral">Civic beta</span>
              </div>
              <p className="eyebrow mt-7 flex items-center gap-2">
                <span className="dot-live" />
                Bengaluru civic intelligence
              </p>
              <h1 className="display mt-3 text-[36px] leading-[1.0]">
                The city speaks.
                <br />
                <em className="text-lime-400">We listen.</em>
              </h1>
            </div>

            <div className="panel animate-in p-5 md:p-7">
              <div className="segmented w-full">
                <button
                  type="button"
                  data-active={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className="flex-1 justify-center"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  data-active={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className="flex-1 justify-center"
                >
                  Create account
                </button>
              </div>

              <div className="mt-7">
                <h2 className="display text-[38px] leading-[0.95]">
                  {mode === 'login' ? (
                    <>
                      Welcome <em>back.</em>
                    </>
                  ) : (
                    <>
                      Join the <em>pulse.</em>
                    </>
                  )}
                </h2>
                <p className="mt-3 text-[12.5px] leading-relaxed text-mist-400">
                  {mode === 'login'
                    ? 'Sign in to report, track and resolve issues in your ward.'
                    : 'Create a citizen account and put your neighbourhood on the record.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
                {mode === 'register' && (
                  <PremiumInput
                    label="Full name"
                    icon={<UserIcon size={15} />}
                    autoComplete="name"
                    placeholder="Ananya Rao"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                )}

                <PremiumInput
                  label="Email address"
                  icon={<Mail size={15} />}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <PremiumInput
                  label="Password"
                  icon={<Lock size={15} />}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="grid h-8 w-8 place-items-center rounded-full text-mist-500 transition-colors hover:bg-white/[0.05] hover:text-cream"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  }
                />

                <PremiumButton
                  type="submit"
                  size="lg"
                  className="mt-2 w-full"
                  loading={loading}
                  iconRight={ArrowRight}
                >
                  {loading
                    ? mode === 'login'
                      ? 'Signing in…'
                      : 'Creating account…'
                    : mode === 'login'
                      ? 'Enter dashboard'
                      : 'Create account'}
                </PremiumButton>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/[0.07]" />
                <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-mist-600">
                  or enter as demo
                </span>
                <span className="h-px flex-1 bg-white/[0.07]" />
              </div>

              <div className="space-y-2">
                {DEMOS.map((demo) => {
                  const Icon = demo.icon;
                  const busy = demoLoading === demo.email;
                  return (
                    <button
                      key={demo.email}
                      type="button"
                      onClick={() => handleDemo(demo.email)}
                      disabled={loading || Boolean(demoLoading)}
                      className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-2.5 text-left transition-all duration-200 hover:border-lime-400/25 hover:bg-lime-400/[0.045] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl border border-white/[0.09] bg-white/[0.03] text-mist-300 transition-colors group-hover:border-lime-400/20 group-hover:text-lime-300">
                        <Icon size={15} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold leading-tight text-cream">
                          {demo.label}
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-mist-500">
                          {demo.desc}
                        </span>
                      </span>
                      {busy ? (
                        <Loader2 size={15} className="animate-spin text-lime-400" />
                      ) : (
                        <ArrowUpRight
                          size={15}
                          className="flex-none text-mist-600 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime-300"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-center font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-600">
                Shared demo password
                <span className="mx-2 text-mist-500">·</span>
                <span className="text-mist-400">Demo@123</span>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-5">
              <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
                <Lock size={10} />
                JWT sessions
              </span>
              <span className="h-3 w-px bg-white/10" />
              <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
                <ShieldCheck size={10} />
                Role-based access
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
