import React from 'react';
import { Navigate } from 'react-router-dom';

// Simple redirect to Help Center as it contains Support logically
const SupportPage = () => {
  return <Navigate to="/help-center" replace />;
};

export default SupportPage;