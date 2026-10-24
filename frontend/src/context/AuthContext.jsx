import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({
    id: "usr_donor_1",
    name: "The Grand Bistro & Banquet",
    email: "bistro@example.com",
    role: "donor",
    organizationType: "Restaurant"
  });
  const [demoUsers, setDemoUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCurrentUser();
    loadDemoUsers();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const res = await api.getCurrentUser();
      if (res && res.success && res.user) {
        setUser(res.user);
      }
    } catch (e) {
      console.warn('Using default demo user profile');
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

  const switchDemoRole = async (userId) => {
    setLoading(true);
    try {
      const res = await api.switchUser(userId);
      if (res && res.success && res.user) {
        setUser(res.user);
        if (res.token) {
          localStorage.setItem('smartsurplus_token', res.token);
        }
      }
    } catch (e) {
      console.error('Error switching user role:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, demoUsers, switchDemoRole, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
