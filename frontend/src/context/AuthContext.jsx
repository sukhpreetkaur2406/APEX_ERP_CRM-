import React, { createContext, useContext, useState, useEffect } from 'react';
import { request } from '../api/axiosClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('apex_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('apex_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      if (token) {
        try {
          const res = await request.current();
          if (res.success && res.result) {
            setUser(res.result);
            localStorage.setItem('apex_admin', JSON.stringify(res.result));
          }
        } catch (err) {
          console.error('Session validation error:', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await request.login({ email, password });
    if (res.success && res.result) {
      setToken(res.result.token);
      setUser(res.result.admin);
      localStorage.setItem('apex_token', res.result.token);
      localStorage.setItem('apex_admin', JSON.stringify(res.result.admin));
      return res.result;
    }
    throw new Error(res.message || 'Login failed');
  };

  const logout = async () => {
    try {
      await request.logout();
    } catch (e) {
      // ignore
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('apex_token');
    localStorage.removeItem('apex_admin');
  };

  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('apex_admin', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

