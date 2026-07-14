import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { getForgotPasswordLink } from '@/lib/whatsappService';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen flex bg-white font-poppins">
      {/* Left Side: Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 sm:p-12 md:p-20">
        {/* Top Branding */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-4">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
              alt="Nur Wisata" 
              className="h-[45px] w-auto object-contain"
            />
            <div className="h-8 w-px bg-gray-300 hidden sm:block"></div>
            <span className="text-lg sm:text-xl font-serif font-bold text-[hsl(var(--secondary))] leading-tight">Badar<br/>Tour & Travel</span>
          </Link>
        </div>

        {/* Center Form */}
        <div className="max-w-md w-full mx-auto my-auto py-12">
          <h2 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))] mb-2">Masuk ke Akun Anda</h2>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mb-8">
            Akses dashboard Anda sebagai Agen Kemitraan atau Marketing.
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--secondary))]/80 mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[hsl(var(--primary))] focus:ring-2 focus:ring-[hsl(var(--primary))]/20 outline-none transition-all duration-200 bg-gray-50/50"
                placeholder="Masukkan email Anda"
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--secondary))]/80">Kata Sandi</label>
                <Link to="/faq" className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline">
                  Lupa Kata Sandi?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[hsl(var(--primary))] focus:ring-2 focus:ring-[hsl(var(--primary))]/20 outline-none transition-all duration-200 bg-gray-50/50 pr-12"
                  placeholder="Masukkan kata sandi Anda"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="flex justify-end mt-2">
                <a href="#" onClick={handleForgotPassword} className="text-sm text-[hsl(var(--primary))] hover:underline font-medium">Lupa Password?</a>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#B0C0D0] hover:bg-[#99AABF] text-[hsl(var(--secondary))] hover:text-white font-bold rounded-xl transition-all duration-300 shadow-md shadow-slate-200 disabled:opacity-50 mt-6"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink mx-4 text-gray-400 text-xs font-semibold uppercase tracking-wider">Atau</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <div className="space-y-3">
            <Link 
              to="/kemitraan-agen" 
              className="flex items-center justify-center w-full py-3.5 px-4 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/90 text-white font-bold rounded-xl transition-all duration-300 shadow-md shadow-yellow-100"
            >
              Daftar Menjadi Agen Kemitraan
            </Link>

            <Link 
              to="/jamaah-login" 
              className="flex items-center justify-center w-full py-3 px-4 border border-gray-200 hover:border-gray-300 text-xs font-bold uppercase tracking-wider text-green-700 hover:bg-green-50 rounded-xl transition-all duration-200"
            >
              Login Jamaah
            </Link>

            <Link 
              to="/admin-login" 
              className="flex items-center justify-center w-full py-3 px-4 border border-gray-200 hover:border-gray-300 text-xs font-bold uppercase tracking-wider text-[hsl(var(--secondary))] hover:bg-gray-50 rounded-xl transition-all duration-200"
            >
              Portal Login Admin / Superadmin
            </Link>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="text-xs text-gray-400">
          © {new Date().getFullYear()} Nur Wisata Haramain. All Rights Reserved.
        </div>
      </div>

      {/* Right Side: Graphic branding */}
      <div className="w-1/2 bg-gradient-to-br from-[#0B1528] to-[#1B2945] relative hidden lg:flex flex-col items-center justify-center p-12 text-center text-white overflow-hidden">
        {/* Subtle geometric pattern/grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        
        {/* Ambient Blur Circles */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[hsl(var(--primary))]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-sm space-y-6">
          <img 
            src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
            alt="Nur Wisata Haramain" 
            className="h-[120px] w-auto mx-auto object-contain mb-8 drop-shadow-2xl brightness-110"
          />
          <h3 className="text-2xl font-serif font-bold text-[hsl(var(--primary))]">Nur Wisata Haramain</h3>
          <h3 className="text-2xl font-serif font-bold text-[hsl(var(--primary))]">Badar Tour & Travel</h3>
          <p className="text-sm text-gray-300 leading-relaxed font-light mt-4">
            Menemani Perjalanan Ibadah Suci Anda dengan Pelayanan Terbaik, Amanah, dan Kenyamanan Utama.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;