import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import PublicLayout from '@/components/PublicLayout.jsx';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const API = import.meta.env.VITE_API_URL || '';

const PendaftaranJamaahPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const referralCode = searchParams.get('ref') || '';
  
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    email: '',
    password: '',
    identity_number: '',
    referral_code: referralCode,
    paket: '',
    consent_syarat_ketentuan: false,
    consent_kebijakan_privasi: false,
    consent_kebenaran_data: false
  });
  const [pakets, setPakets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchPakets = async () => {
      try {
        const res = await fetch(`${API}/api/collections/nwh_paket/records?filter=status!='suspended'`);
        if (res.ok) {
          const data = await res.json();
          const list = data.items || [];
          setPakets(list);
          if (list.length > 0) {
            setFormData(prev => ({ ...prev, paket: list[0].nama_paket || list[0].nama }));
          }
        }
      } catch (err) {
        console.error('Gagal mengambil paket:', err);
      }
    };
    fetchPakets();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register-jamaah`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success(data.message || 'Pendaftaran berhasil!');
        setSuccess(true);
      } else {
        toast.error(data.message || 'Gagal mendaftar');
      }
    } catch (error) {
      console.error(error);
      toast.error('Terjadi kesalahan pada sistem pendaftaran.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>Pendaftaran Jamaah - PT Nur Wisata Haramain</title>
      </Helmet>

      <section className="bg-[hsl(var(--secondary))] text-white pt-40 pb-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(var(--primary))]/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[hsl(var(--primary))] mb-6 leading-tight">Pendaftaran Jamaah Baru</h1>
          <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-10">
            Daftarkan diri Anda atau keluarga untuk perjalanan suci penuh berkah bersama kami.
          </p>
        </div>
      </section>

      <section className="py-20 bg-[hsl(var(--background))]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-[hsl(var(--border))]">
            
            {referralCode && !success && (
              <div className="mb-8 p-4 bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/30 rounded-xl text-center">
                <p className="text-[hsl(var(--secondary))] font-medium">
                  Anda mendaftar menggunakan Kode Referral: <strong className="text-[hsl(var(--primary))] bg-[hsl(var(--secondary))] px-2 py-1 rounded">{referralCode}</strong>
                </p>
              </div>
            )}

            {success ? (
              <div className="text-center py-10">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-[hsl(var(--secondary))] mb-4">Pendaftaran Berhasil!</h3>
                <p className="text-[hsl(var(--muted-foreground))] mb-8">
                  Pendaftaran jamaah dan pembuatan akun berhasil. Silakan login ke Portal Jamaah untuk melihat detail perjalanan Anda.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={() => navigate('/jamaah-login')} className="px-8 py-6 rounded-xl bom-btn-primary">
                    Login ke Portal Jamaah
                  </Button>
                  <Button onClick={() => navigate('/')} variant="outline" className="px-8 py-6 rounded-xl">
                    Kembali ke Beranda
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Nama Lengkap *</label>
                  <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="Sesuai KTP" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Nomor Telepon / WhatsApp *</label>
                  <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="081234567890" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Email *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="email@contoh.com" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Password *</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="Buat password untuk portal jamaah" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Nomor KTP (Opsional)</label>
                  <input type="text" name="identity_number" value={formData.identity_number} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="16 Digit NIK" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Pilihan Paket Perjalanan *</label>
                  <select
                    name="paket"
                    value={formData.paket}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all cursor-pointer text-sm text-gray-900"
                  >
                    {pakets.map(p => {
                      const name = p.nama_paket || p.nama;
                      const hargaFormatted = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p.harga || p.harga_base || 0);
                      return (
                        <option key={p.id} value={name}>
                          {name} ({hargaFormatted})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[hsl(var(--secondary))] mb-2">Kode Referral Agen (Opsional)</label>
                  <input type="text" name="referral_code" value={formData.referral_code} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent transition-all" placeholder="Misal: REF-ABC123" />
                  {referralCode && <p className="text-xs text-[hsl(var(--primary))] mt-2 font-medium">Terisi otomatis dari link agen Anda.</p>}
                </div>
                
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <h3 className="text-md font-bold text-[hsl(var(--secondary))]">Persetujuan Pendaftaran</h3>
                  <div className="flex items-start gap-3">
                    <input type="checkbox" name="consent_syarat_ketentuan" checked={formData.consent_syarat_ketentuan} onChange={handleChange} id="consent_sk" className="mt-1" required />
                    <label htmlFor="consent_sk" className="text-sm text-gray-600">Saya telah membaca dan menyetujui <Link to="/syarat-ketentuan" target="_blank" className="text-blue-600 hover:underline">Syarat dan Ketentuan</Link> pendaftaran.</label>
                  </div>
                  <div className="flex items-start gap-3">
                    <input type="checkbox" name="consent_kebijakan_privasi" checked={formData.consent_kebijakan_privasi} onChange={handleChange} id="consent_kp" className="mt-1" required />
                    <label htmlFor="consent_kp" className="text-sm text-gray-600">Saya telah membaca dan menyetujui Kebijakan Privasi terkait pengelolaan data.</label>
                  </div>
                  <div className="flex items-start gap-3">
                    <input type="checkbox" name="consent_kebenaran_data" checked={formData.consent_kebenaran_data} onChange={handleChange} id="consent_kd" className="mt-1" required />
                    <label htmlFor="consent_kd" className="text-sm text-gray-600">
                      Pembayaran Sah hanya melalui rekening, yaitu : <br/><br/>
                      7090086469 - Bank Central Asia - Bahana Optimal Mandiri<br/>
                      1230067000788 - Bank Mandiri - Nur wisata haramain
                    </label>
                  </div>
                </div>
                <div className="pt-6">
                  <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold bom-btn-primary shadow-lg hover:shadow-xl transition-all">
                    {loading ? 'Memproses...' : 'Daftar Sekarang'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default PendaftaranJamaahPage;
