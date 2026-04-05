import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Profile } from '../lib/types';
import { verifyPassword, saveSession, loadSession, clearSession } from '../lib/auth';
import { useData } from './DataContext';

interface AuthContextValue {
  currentUser: Profile | null;
  isLoading: boolean;
  login: (username: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { state } = useData();
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userId = loadSession();
    if (userId) {
      const user = state.profiles.find(p => p.id === userId && p.is_active);
      setCurrentUser(user || null);
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string, rememberMe: boolean) => {
    const user = state.profiles.find(
      p => p.username.toLowerCase() === username.toLowerCase() && p.is_active
    );
    if (!user) {
      return { success: false, error: 'Invalid username or password.' };
    }
    if (!verifyPassword(password, user.password_hash)) {
      return { success: false, error: 'Invalid username or password.' };
    }
    saveSession(user.id, rememberMe);
    setCurrentUser(user);
    return { success: true };
  };

  const logout = () => {
    clearSession();
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
