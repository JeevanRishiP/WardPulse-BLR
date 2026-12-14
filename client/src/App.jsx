import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AuthPage from '@/pages/AuthPage';
import CitizenDashboard from '@/pages/CitizenDashboard';
import OfficialDashboard from '@/pages/OfficialDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';

function UnauthorizedPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950">
      <div className="card p-8 text-center max-w-md w-full">
        <h2 className="text-xl font-bold text-white mb-2">Not authorized</h2>
        <p className="text-sm text-slate-400 mb-6">
          Your role does not have access to this section.
        </p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to dashboard
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div className="pt-16 pb-8 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
                  <Navbar />
                  <CitizenDashboard />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/official"
            element={
              <ProtectedRoute roles={['official', 'admin']}>
                <div className="pt-16 pb-8 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
                  <Navbar />
                  <OfficialDashboard />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <div className="pt-16 pb-8 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
                  <Navbar />
                  <AdminDashboard />
                </div>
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
