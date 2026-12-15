import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import AuthPage from '@/pages/AuthPage';
import CitizenDashboard from '@/pages/CitizenDashboard';
import OfficialDashboard from '@/pages/OfficialDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { PremiumButton } from '@/components/ui';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

function Atmosphere() {
  return (
    <>
      <div className="app-bg" aria-hidden="true">
        <span className="orb orb-moss -left-40 -top-44 h-[560px] w-[560px]" />
        <span className="orb orb-lime -right-24 top-20 h-[420px] w-[420px]" />
        <span className="orb orb-sand bottom-[-14rem] left-1/3 h-[460px] w-[460px]" />
      </div>
      <div className="app-grid" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.06]">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="eyebrow">WardPulse BLR · Civic intelligence for Bengaluru</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">
            <span className="dot-live" />
            All systems operational
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600">
            BBMP · BWSSB
          </span>
        </div>
      </div>
    </footer>
  );
}

function Shell({ children }) {
  return (
    <div className="relative min-h-screen">
      <Atmosphere />
      <Navbar />
      <main className="mx-auto w-full max-w-[1240px] px-4 pb-20 pt-28 md:px-8 md:pt-32">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function UnauthorizedPage() {
  const navigate = useNavigate();
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <Atmosphere />
      <div className="panel relative z-10 w-full max-w-md p-10 text-center animate-in">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-coral-500/25 bg-coral-500/10 text-coral-400">
          <ShieldAlert size={24} strokeWidth={1.7} />
        </span>
        <p className="eyebrow mt-6">Access restricted</p>
        <h1 className="display mt-3 text-[42px] leading-none">
          Not your <em>ward.</em>
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-mist-400">
          Your role doesn&apos;t have clearance for this section. Head back to the dashboard
          you do own.
        </p>
        <PremiumButton
          className="mt-8 w-full"
          iconLeft={ArrowLeft}
          onClick={() => navigate('/')}
        >
          Back to my dashboard
        </PremiumButton>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Shell>
                  <CitizenDashboard />
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/official"
            element={
              <ProtectedRoute roles={['official', 'admin']}>
                <Shell>
                  <OfficialDashboard />
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <Shell>
                  <AdminDashboard />
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
