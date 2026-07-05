import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import PublicLayout from '@/components/PublicLayout.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { CheckCircle2, Copy } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const KemitraanAgenPage = () => {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    phone: '',
    ktp: '',
    alamat: '',
    kota: '',
    rekening: '',
    nama_bank: '',
    atas_nama: '',
    pengalaman: ''
  });
  const [credentials, setCredentials] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create agent with Active status auto-approved
      const res = await pb.collection('nwh_agents').create({
        ...formData,
        status: 'Active',
        approval_status: 'Approved',
        tanggal_approval: new Date().toISOString()
      }, { $autoCancel: false });
      
      toast.success('Pendaftaran berhasil! Akun Anda langsung aktif.');
      setCredentials({ email: res.email, password: res.temp_password });
      setFormData({
        nama: '', email: '', phone: '', ktp: '', alamat: '', kota: '', rekening: '', nama_bank: '', atas_nama: '', pengalaman: ''
      });
    } catch (error) {
      console.error(error);
      if (error.status === 400) {
        toast.error('Email ini sudah digunakan atau data tidak valid.');
      } else {
        toast.error('Terjadi kesalahan pada sistem pendaftaran.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>Pendaftaran Kemitraan Agen - PT Bahana Optimal Mandiri</title>
      </Helmet>

      {/* Hero Section */}
      <section className="bg-[hsl(var(--secondary))] text-white pt-40 pb-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(var(--primary))]/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-[hsl(var(--primary))] mb-6 leading-tight">Bergabunglah Menjadi Agen Resmi Kami</h1>
          <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-10">
            Dapatkan potensi penghasilan tidak terbatas sekaligus raih pahala dengan memfasilitasi tamu-tamu Allah berangkat ke Tanah Suci.
          </p>
        </div>
      </section>

      {/* Keuntungan List (Numbered layout) */}
      <section className="py-20 bg-white border-b border-[hsl(var(--border))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))]">Mengapa Menjadi Agen BOM?</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Komisi Menarik", desc: "Skema komisi tiering yang adil dan menguntungkan, mulai dari 2.0% hingga 3.0% per penjualan." },
              { title: "Pencairan Rutin", desc: "Komisi otomatis dibayarkan setiap tanggal 20 tanpa proses klaim yang berbelit." },
              { title: "Dukungan Marketing", desc: "Akses penuh ke dashboard canggih dan materi promosi digital siap pakai." },
              { title: "Transparansi Sistem", desc: "Pantau omzet, jumlah jamaah, dan status pembayaran secara real-time via Dashboard." },
              { title: "Legalitas Terjamin", desc: "PT Bahana Optimal Mandiri memiliki izin resmi (U.22/2022) sehingga aman untuk dipasarkan." }
            ].map((item, idx) => (
              <div key={idx} className="relative p-8 rounded-3xl bg-[hsl(var(--background))] border border-[hsl(var(--border))]">
                <span className="absolute -top-6 left-8 text-7xl font-bold font-serif text-[hsl(var(--primary))]/20 pointer-events-none">
                  0{idx + 1}
                </span>
                <h3 className="text-xl font-bold text-[hsl(var(--secondary))] mt-4 mb-3">{item.title}</h3>
                <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tier Komisi Diagram */}
      <section className="py-20 bg-[hsl(var(--accent))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))]">Struktur Komisi Progresif</h2>
            <p className="text-[hsl(var(--muted-foreground))] mt-4">Semakin besar omzet Anda, semakin tinggi persentase komisi yang didapat.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { tier: "Tier 1", omzet: "Rp 1M - 300M", percent: "2.0%", color: "bg-blue-50 text-blue-700 border-blue-200" },
              { tier: "Tier 2", omzet: "Rp 301M - 550M", percent: "2.5%", color: "bg-purple-50 text-purple-700 border-purple-200" },
              { tier: "Tier 3", omzet: "Rp 551M - 1.5B", percent: "2.8%", color: "bg-[hsl(var(--primary))]/10 text-[hsl(var(--secondary))] border-[hsl(var(--primary))]/30" },
              { tier: "Tier 4", omzet: "> Rp 1.501B", percent: "3.0%", color: "bg-slate-900 text-white border-slate-700" }
            ].map((t, idx) => (
              <div key={idx} className={`rounded-3xl p-8 border text-center ${t.color}`}>
                <h4 className="text-xl font-bold mb-2">{t.tier}</h4>
                <p className="text-sm opacity-80 mb-6 font-medium">Omzet: {t.omzet}</p>
                <div className="text-5xl font-bold font-serif mb-2">{t.percent}</div>
                <p className="text-sm font-bold uppercase tracking-widest opacity-70">Komisi</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-20 bg-[hsl(var(--background))]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-2xl border border-[hsl(var(--border))]">
            <div className="mb-10 text-center border-b border-[hsl(var(--border))] pb-10">
              <h2 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-4">Formulir Pendaftaran Agen</h2>
              <p className="text-[hsl(var(--muted-foreground))]">Lengkapi data diri Anda di bawah ini secara akurat untuk keperluan verifikasi dan pencairan komisi.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Data Diri */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-[hsl(var(--primary))] flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center text-sm">1</span> Data Pribadi
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Nama Lengkap Sesuai KTP *</label>
                    <input type="text" name="nama" required value={formData.nama} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Nomor KTP (NIK) *</label>
                    <input type="text" name="ktp" required value={formData.ktp} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Alamat Email *</label>
                    <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">No. WhatsApp Aktif *</label>
                    <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Alamat Domisili Lengkap *</label>
                    <input type="text" name="alamat" required value={formData.alamat} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Kota/Provinsi *</label>
                    <input type="text" name="kota" required value={formData.kota} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                </div>
              </div>

              {/* Data Rekening */}
              <div className="space-y-6 pt-6 border-t border-[hsl(var(--border))]">
                <h3 className="text-xl font-bold text-[hsl(var(--primary))] flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center text-sm">2</span> Data Rekening (Pencairan Komisi)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Nama Bank *</label>
                    <input type="text" name="nama_bank" required placeholder="Contoh: BSI, Mandiri, BCA" value={formData.nama_bank} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Nomor Rekening *</label>
                    <input type="text" name="rekening" required value={formData.rekening} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Atas Nama Rekening *</label>
                    <input type="text" name="atas_nama" required value={formData.atas_nama} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium" />
                  </div>
                </div>
              </div>

              {/* Opsional */}
              <div className="space-y-6 pt-6 border-t border-[hsl(var(--border))]">
                <h3 className="text-xl font-bold text-[hsl(var(--primary))] flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center text-sm">3</span> Pengalaman (Opsional)
                </h3>
                <div>
                  <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Pernah menjadi agen travel / sales sebelumnya?</label>
                  <textarea name="pengalaman" rows="3" value={formData.pengalaman} onChange={handleChange} className="w-full p-4 rounded-xl bg-[hsl(var(--muted))] border-transparent focus:bg-white focus:border-[hsl(var(--primary))] outline-none transition-all text-sm font-medium resize-none" placeholder="Ceritakan pengalaman singkat Anda..."></textarea>
                </div>
              </div>

              <div className="bg-[hsl(var(--accent))] p-6 rounded-2xl border border-[hsl(var(--primary))]/20 text-sm text-[hsl(var(--muted-foreground))]">
                <div className="flex gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[hsl(var(--primary))] shrink-0 mt-0.5" />
                  <p>Dengan menekan tombol daftar, Anda menyetujui Syarat dan Ketentuan Kemitraan Agen PT Bahana Optimal Mandiri. Data yang Anda kirimkan akan dienkripsi dan dijaga kerahasiaannya.</p>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bom-btn-primary py-4 text-lg mt-8 rounded-2xl shadow-xl shadow-[hsl(var(--primary))]/20">
                {loading ? 'Memproses Pendaftaran...' : 'Kirim Pendaftaran Agen'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <Dialog open={!!credentials} onOpenChange={(val) => { if(!val) setCredentials(null); }}>
        <DialogContent className="max-w-md bg-white p-8 rounded-3xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-[hsl(var(--secondary))] text-center">Pendaftaran Berhasil</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center border border-green-200">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-600" />
              <p className="font-medium">Akun Agen Anda telah aktif dan siap digunakan!</p>
            </div>
            
            <div className="bg-[hsl(var(--muted))] p-6 rounded-2xl border border-[hsl(var(--border))] space-y-4">
              <p className="text-sm text-center text-[hsl(var(--muted-foreground))]">Gunakan detail berikut untuk login ke Dashboard Agen Anda:</p>
              
              <div>
                <label className="text-xs font-bold text-[hsl(var(--secondary))] uppercase tracking-wider">Email Login</label>
                <div className="mt-1 flex items-center justify-between bg-white p-3 rounded-lg border">
                  <span className="font-medium text-sm">{credentials?.email}</span>
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold text-[hsl(var(--secondary))] uppercase tracking-wider">Password Sementara</label>
                <div className="mt-1 flex items-center justify-between bg-white p-3 rounded-lg border">
                  <span className="font-mono font-bold text-lg text-[hsl(var(--primary))]">{credentials?.password}</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(credentials?.password);
                      toast.success('Password disalin ke clipboard');
                    }}
                    className="p-2 hover:bg-[hsl(var(--muted))] rounded-md text-[hsl(var(--muted-foreground))] transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <Button onClick={() => setCredentials(null)} className="w-full py-6 rounded-xl text-md font-bold bom-btn-primary">
              Saya Sudah Menyimpan Password Ini
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
};

export default KemitraanAgenPage;