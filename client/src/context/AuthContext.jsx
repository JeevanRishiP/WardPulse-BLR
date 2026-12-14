import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const token = localStorage.getItem('wp_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.setToken(token);
    api
      .get('/auth/me')
      .then(({ user }) => { if (mounted) setUser(user); })
      .catch(() => {
        if (mounted) {
          localStorage.removeItem('wp_token');
          setUser(null);
        }
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const login = (token, user) => {
    localStorage.setItem('wp_token', token);
    api.setToken(token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('wp_token');
    api.clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
