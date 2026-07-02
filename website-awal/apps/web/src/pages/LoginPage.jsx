import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { toast } from 'sonner';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login berhasil');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Login gagal. Periksa email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
        <div className="text-center">
          <img 
            src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
            alt="Nur Wisata" 
            className="mx-auto h-[80px] sm:h-[100px] w-auto object-contain mb-6"
          />
          <h2 className="text-3xl font-poppins font-bold text-[hsl(var(--secondary))]">Login Agen</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Masuk ke portal kemitraan PT Bahana Optimal Mandiri
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none"
                placeholder="email@anda.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bom-btn-primary"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
        <div className="text-center mt-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Belum menjadi agen? <Link to="/kemitraan-agen" className="text-[hsl(var(--primary))] font-semibold hover:underline">Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;