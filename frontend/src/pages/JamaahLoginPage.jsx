import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext.jsx';
import Footer from '@/components/Footer.jsx';
import Header from '@/components/Header.jsx';
import { getForgotPasswordLink } from '@/lib/whatsappService';

const JamaahLoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // (H3) login() mengembalikan authData PocketBase ({ token, record }),
      // BUKAN { success, user }. Sebelumnya login sukses pun jatuh ke cabang
      // error & tidak redirect. Baca role dari authData.record.
      const authData = await login(formData.email, formData.password);
      const role = authData?.record?.role;
      toast.success('Login berhasil! Selamat datang.');
      if (role === 'jamaah') {
        navigate('/jamaah-dashboard');
      } else if (['admin', 'super_admin', 'finance', 'operasional'].includes(role)) {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      // PocketBase melempar error saat kredensial salah.
      toast.error(err?.message || 'Email atau password salah.');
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
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Helmet>
        <title>Login Jamaah | PT Bahana Optimal Mandiri</title>
      </Helmet>
      
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 py-20">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-[hsl(var(--secondary))] p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-xl -ml-12 -mb-12"></div>
            
            <h2 className="text-2xl font-bold font-serif text-white relative z-10 mb-2">Portal Jamaah</h2>
            <p className="text-white/80 text-sm relative z-10">Masuk untuk melihat detail perjalanan & pembayaran Anda</p>
          </div>
          
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Email Jamaah</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-[hsl(var(--primary))] outline-none transition-all"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-gray-700">Password</label>
                  <a href="#" onClick={handleForgotPassword} className="text-sm text-[hsl(var(--primary))] hover:underline font-medium">
                    Lupa Password?
                  </a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-[hsl(var(--primary))] outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[hsl(var(--secondary))] hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-md mt-6"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Masuk Dashboard'}
                {!loading && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-600">
                Belum mendaftar sebagai jamaah?{' '}
                <Link to="/#paket-section" className="text-[hsl(var(--secondary))] font-bold hover:underline">
                  Daftar Sekarang
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default JamaahLoginPage;
