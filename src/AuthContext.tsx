import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from './api';
import { User } from './types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function checkSavedLogin() {
    const token = localStorage.getItem('wms_access_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const currentUser: User = await apiRequest('/api/auth/me/');
      setUser(currentUser);
    } catch {
      localStorage.removeItem('wms_access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkSavedLogin();
  }, []);

  async function login(username: string, password: string) {
    const result = await apiRequest('/api/auth/login/', 'POST', {
      username: username,
      password: password,
    });
    localStorage.setItem('wms_access_token', result.access);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem('wms_access_token');
    setUser(null);
  }

  const value: AuthContextValue = {
    user: user,
    loading: loading,
    login: login,
    logout: logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
