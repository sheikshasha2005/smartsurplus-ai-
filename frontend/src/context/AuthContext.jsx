import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('smartsurplus_user');
      const savedToken = localStorage.getItem('smartsurplus_token');
      // Strictly require both saved user and token; otherwise require authentication
      return (savedUser && savedToken) ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('smartsurplus_token') || '');
  const [demoUsers, setDemoUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'register' | 'forgot'

  useEffect(() => {
    loadCurrentUser();
    loadDemoUsers();
  }, []);

  const loadCurrentUser = async () => {
    const savedToken = localStorage.getItem('smartsurplus_token');
    if (!savedToken) {
      setUser(null);
      return;
    }
    try {
      const res = await api.getCurrentUser();
      if (res && res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('smartsurplus_user', JSON.stringify(res.user));
      } else {
        // Invalid session
        setUser(null);
        localStorage.removeItem('smartsurplus_token');
        localStorage.removeItem('smartsurplus_user');
      }
    } catch (e) {
      console.warn('Network issue checking user session');
    }
  };

  const loadDemoUsers = async () => {
    try {
      const res = await api.getDemoUsers();
      if (res && res.success && res.users) {
        setDemoUsers(res.users);
      }
    } catch (e) {
      console.warn('Could not fetch demo users list');
    }
  };

  const openAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.login(email, password);
      if (res && res.success && res.user) {
        setUser(res.user);
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('smartsurplus_token', res.token);
        }
        localStorage.setItem('smartsurplus_user', JSON.stringify(res.user));
        return { success: true, user: res.user, message: res.message };
      } else {
        return { success: false, message: res?.message || 'Login failed. Please verify your credentials.' };
      }
    } catch (err) {
      return { success: false, message: 'Network or server error during login.' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.register(userData);
      if (res && res.success && res.user) {
        setUser(res.user);
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('smartsurplus_token', res.token);
        }
        localStorage.setItem('smartsurplus_user', JSON.stringify(res.user));
        return { success: true, user: res.user, message: res.message };
      } else {
        return { success: false, message: res?.message || 'Registration failed.' };
      }
    } catch (err) {
      return { success: false, message: 'Network or server error during registration.' };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      const res = await api.forgotPassword(email);
      return res;
    } catch (err) {
      return { success: false, message: 'Network error sending password reset code.' };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email, code, newPassword) => {
    setLoading(true);
    try {
      const res = await api.resetPassword(email, code, newPassword);
      if (res && res.success && res.user) {
        setUser(res.user);
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('smartsurplus_token', res.token);
        }
        localStorage.setItem('smartsurplus_user', JSON.stringify(res.user));
      }
      return res;
    } catch (err) {
      return { success: false, message: 'Network error resetting password.' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('smartsurplus_token');
    localStorage.removeItem('smartsurplus_user');
    setToken('');
    setUser(null);
  };

  const switchDemoRole = async (userId) => {
    setLoading(true);
    try {
      const res = await api.switchUser(userId);
      if (res && res.success && res.user) {
        setUser(res.user);
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('smartsurplus_token', res.token);
        }
        localStorage.setItem('smartsurplus_user', JSON.stringify(res.user));
      }
    } catch (e) {
      console.error('Error switching user role:', e);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        isAdmin,
        isAuthenticated,
        demoUsers,
        loading,
        isAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        forgotPassword,
        resetPassword,
        logout,
        switchDemoRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
