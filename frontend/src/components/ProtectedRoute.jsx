import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { isAuthenticated, currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roleRequired && currentUser?.role !== roleRequired) {
    // Redirect authorized users to their correct dashboards based on role
    if (currentUser?.role === 'jamaah') {
      return <Navigate to="/jamaah-dashboard" replace />;
    } else if (currentUser?.role === 'agent') {
      return <Navigate to="/dashboard" replace />;
    } else if (['admin', 'super_admin', 'finance', 'operasional'].includes(currentUser?.role)) {
      return <Navigate to="/admin-dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;