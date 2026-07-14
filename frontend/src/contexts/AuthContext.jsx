import React, { createContext, useContext, useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Safe initialization: check if authStore exists, fallback to localStorage
  const getInitialUser = () => {
    try {
      if (pb.authStore?.model) return pb.authStore.model;
    } catch (e) {
      console.warn('authStore access failed:', e.message);
    }
    const stored = localStorage.getItem('pb_auth');
    return stored ? JSON.parse(stored).model : null;
  };

  const [currentUser, setCurrentUser] = useState(getInitialUser());
  const [isAuthenticated, setIsAuthenticated] = useState(!!getInitialUser());
  const [loading, setLoading] = useState(true);

  // Admin specific state (admin & super_admin dapat mengakses portal admin)
  const isAdminRole = ['admin', 'super_admin'].includes(currentUser?.role);
  const isAdminAuthenticated = isAuthenticated && isAdminRole;
  const adminUser = isAdminRole ? currentUser : null;

  useEffect(() => {
    try {
      const unsubscribe = pb.authStore?.onChange((token, model) => {
        setCurrentUser(model);
        setIsAuthenticated(!!model);
      });
      setLoading(false);
      return () => unsubscribe?.();
    } catch (e) {
      console.warn('authStore onChange failed:', e.message);
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password, { $autoCancel: false });
      // Store in localStorage for persistence
      localStorage.setItem('pb_auth', JSON.stringify({
        token: authData.token,
        model: authData.record
      }));
      setCurrentUser(authData.record);
      setIsAuthenticated(true);
      return authData;
    } catch (error) {
      throw error;
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password, { $autoCancel: false });

      // Portal admin dapat diakses admin, super_admin, finance, & operasional
      // (harus sama dengan ProtectedAdminRoute agar tidak ada yang tertolak keliru).
      const adminRoles = ['admin', 'super_admin', 'finance', 'operasional'];
      if (!adminRoles.includes(authData.record.role)) {
        localStorage.removeItem('pb_auth');
        pb.authStore?.clear?.();
        throw new Error('Akun ini tidak memiliki akses ke portal admin.');
      }

      // Store in localStorage
      localStorage.setItem('pb_auth', JSON.stringify({
        token: authData.token,
        model: authData.record
      }));
      setCurrentUser(authData.record);
      setIsAuthenticated(true);
      return authData;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('pb_auth');
    pb.authStore?.clear?.();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const adminLogout = () => {
    localStorage.removeItem('pb_auth');
    pb.authStore?.clear?.();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const signup = async (data) => {
    try {
      const record = await pb.collection('users').create(data, { $autoCancel: false });
      return record;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    currentUser,
    isAuthenticated,
    isAdminAuthenticated,
    adminUser,
    login,
    adminLogin,
    logout,
    adminLogout,
    signup,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};