import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';

const ProtectedAdminRoute = ({ children }) => {
  const { currentUser, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--admin-primary))]"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  // Portal admin dapat diakses oleh admin, super_admin, finance, & operasional
  const adminRoles = ['admin', 'super_admin', 'finance', 'operasional'];
  if (!adminRoles.includes(currentUser?.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;