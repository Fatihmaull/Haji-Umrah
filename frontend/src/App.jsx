import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import RegisterAgent from './pages/RegisterAgent';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RegistrationForm from './pages/RegistrationForm';
import { useAuth } from './context/AuthContext';

// Komponen Pembatas Akses Rute Otentikasi (Route Guard)
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Memuat Halaman...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'agent' ? '/agent-dashboard' : '/admin-dashboard'} replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Rute Publik */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register-agent" element={<RegisterAgent />} />
        
        {/* Rute Pendaftaran Jamaah Mandiri (Akses Publik, bisa pakai param ?ref=KODE_AGEN) */}
        <Route path="/register-jamaah" element={<RegistrationForm />} />

        {/* Rute Terproteksi Agen */}
        <Route 
          path="/agent-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['agent']}>
              <AgentDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Rute Terproteksi Admin (Super Admin, Operasional, Finance) */}
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['super_admin', 'operasional', 'finance']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Rute Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
