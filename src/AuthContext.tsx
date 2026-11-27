import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from './api';
import { User } from './types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkCurrentUser() {
      const token = localStorage.getItem('wms_access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const me = await apiRequest<User>('/api/auth/me/');
        setUser(me);
      } catch {
        localStorage.removeItem('wms_access_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkCurrentUser();
  }, []);

  async function login(username: string, password: string) {
    const result = await apiRequest<{ access: string; user: User }>(
      '/api/auth/login/',
      'POST',
      { username, password }
    );
    localStorage.setItem('wms_access_token', result.access);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem('wms_access_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
