import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('passhub_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('passhub_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.data);
          localStorage.setItem('passhub_user', JSON.stringify(res.data.data));
        } catch (err) {
          console.warn('Auth check failed:', err.message);
          setUser(null);
          setToken(null);
          localStorage.removeItem('passhub_user');
          localStorage.removeItem('passhub_token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, ...userData } = res.data.data;
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('passhub_token', newToken);
    localStorage.setItem('passhub_user', JSON.stringify(userData));
    return userData;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { token: newToken, ...userData } = res.data.data;
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('passhub_token', newToken);
    localStorage.setItem('passhub_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('passhub_token');
    localStorage.removeItem('passhub_user');
  };

  const updateProfile = async (data) => {
    const res = await api.put('/auth/profile', data);
    setUser(res.data.data);
    localStorage.setItem('passhub_user', JSON.stringify(res.data.data));
    return res.data.data;
  };

  // Demo 1-click login helper
  const demoLogin = async (role) => {
    const credentials = {
      admin: { email: 'admin@passhub.com', password: 'password123' },
      security: { email: 'security@passhub.com', password: 'password123' },
      host: { email: 'host.tech@passhub.com', password: 'password123' },
      visitor: { email: 'visitor@passhub.com', password: 'password123' },
    };

    const cred = credentials[role];
    if (cred) {
      return await login(cred.email, cred.password);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateProfile,
        demoLogin,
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
