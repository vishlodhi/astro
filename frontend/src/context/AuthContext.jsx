import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('astro_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifySession() {
      const savedToken = localStorage.getItem('astro_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        setUser(res.data.user);
      } catch {
        localStorage.removeItem('astro_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, []);

  const saveAuth = (newToken, newUser) => {
    localStorage.setItem('astro_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const register = async (formData) => {
    const res = await authApi.register(formData);
    saveAuth(res.data.token, res.data.user);
    return res.data;
  };

  const login = async (formData) => {
    const res = await authApi.login(formData);
    saveAuth(res.data.token, res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('astro_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
