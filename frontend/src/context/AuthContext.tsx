import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: () => Promise<void>;
  register: (name: string, email: string, password: string, interests?: string[]) => Promise<void>;
  logout: () => void;
  updateOnboarding: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('recall_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch {
      // Auto-fallback: try demo login if token failed
      try {
        const demoRes = await api.post('/auth/demo-login');
        setToken(demoRes.data.access_token);
        localStorage.setItem('recall_token', demoRes.data.access_token);
        setUser(demoRes.data.user);
      } catch {
        setUser(null);
        setToken(null);
        localStorage.removeItem('recall_token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      // For immediate hackathon convenience, if no token, automatically trigger demo login
      demoLogin().catch(() => setLoading(false));
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { access_token, user: userData } = res.data;
      localStorage.setItem('recall_token', access_token);
      setToken(access_token);
      setUser(userData);
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/demo-login');
      const { access_token, user: userData } = res.data;
      localStorage.setItem('recall_token', access_token);
      setToken(access_token);
      setUser(userData);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, interests?: string[]) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password, interests });
      const { access_token, user: userData } = res.data;
      localStorage.setItem('recall_token', access_token);
      setToken(access_token);
      setUser(userData);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('recall_token');
    setToken(null);
    setUser(null);
  };

  const updateOnboarding = async (data: Partial<User>) => {
    const res = await api.post('/auth/onboarding', data);
    setUser(res.data);
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        demoLogin,
        register,
        logout,
        updateOnboarding,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
