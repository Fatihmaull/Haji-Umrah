import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { getForgotPasswordLink } from '@/lib/whatsappService';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email wajib diisi';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Format email tidak valid';
    }
    
    if (!password) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      await adminLogin(email, password);
      toast.success('Login admin berhasil');
      navigate('/admin-dashboard');
    } catch (error) {
      toast.error(error.message || 'Login gagal. Periksa kredensial Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      const link = await getForgotPasswordLink();
      window.open(link, '_blank');
    } catch (error) {
      toast.error('Gagal membuka link WhatsApp');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[hsl(var(--admin-primary))] to-blue-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        <div className="text-center">
          <div className="flex flex-col items-center justify-center mb-6">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
              alt="Nur Wisata Admin" 
              className="h-[80px] sm:h-[100px] w-auto object-contain mb-2"
            />
            <span className="text-xl font-serif font-bold text-gray-900 leading-tight">Badar Tour & Travel</span>
          </div>
          <h2 className="text-3xl font-poppins font-bold text-gray-900">Admin Portal</h2>
          <p className="mt-2 text-sm text-gray-500">
            Akses khusus administrator sistem
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Admin</label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all`}
                placeholder="admin@nurwisata.com"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <a href="#" onClick={handleForgotPassword} className="text-sm text-blue-600 hover:underline font-medium">Lupa Password?</a>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                className={`w-full px-4 py-3 rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-[hsl(var(--admin-primary))] hover:bg-[hsl(var(--admin-primary))]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[hsl(var(--admin-primary))] transition-colors disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Login Admin'}
          </button>
        </form>
        
        <div className="text-center mt-6 pt-6 border-t border-gray-100">
          <Link to="/login" className="text-sm text-gray-500 hover:text-[hsl(var(--admin-primary))] font-medium transition-colors">
            &larr; Kembali ke Login Biasa
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;