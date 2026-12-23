import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';

const AuthContext = createContext<{
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
} | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUserState(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((tokenValue: string, userData: User) => {
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(tokenValue);
    setUserState(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUserState(null);
    window.location.href = '/login';
  }, []);

  const setUser = useCallback((userData: User) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUserState(userData);
  }, []);

  const isAuthenticated = !!token && !!user;

  if (isLoading) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isLoading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};