import React, { createContext, useContext, useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(pb.authStore.model);
  const [isAuthenticated, setIsAuthenticated] = useState(pb.authStore.isValid);
  const [loading, setLoading] = useState(true);

  // Admin specific state
  const isAdminAuthenticated = isAuthenticated && currentUser?.role === 'admin';
  const adminUser = currentUser?.role === 'admin' ? currentUser : null;

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token, model) => {
      setCurrentUser(model);
      setIsAuthenticated(!!model);
    });

    setLoading(false);
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password, { $autoCancel: false });
      return authData;
    } catch (error) {
      throw error;
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password, { $autoCancel: false });
      
      if (authData.record.role !== 'admin') {
        pb.authStore.clear();
        throw new Error('Anda bukan admin');
      }
      
      return authData;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    pb.authStore.clear();
  };

  const adminLogout = () => {
    pb.authStore.clear();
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