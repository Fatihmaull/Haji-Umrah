import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import PublicLayout from '@/components/PublicLayout.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { useSettings } from '@/hooks/useSettings.js';

const HubungiKamiPage = () => {
  const { settings } = useSettings();

  const getWaLink = (num, text = '') => {
    if (!num) return '#';
    let clean = num.replace(/[\s\-\(\)\+]/g, '');
    if (clean.startsWith('0')) {
      clean = '62' + clean.slice(1);
    }
    const query = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${clean}${query}`;
  };

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    telepon: '',
    pesan: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await pb.collection('contacts').create(formData, { $autoCancel: false });
      toast.success('Pesan Anda berhasil dikirim! Tim kami akan merespons melalui email/telepon.');
      setFormData({ nama: '', email: '', telepon: '', pesan: '' });
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengirim pesan. Silakan coba kembali atau hubungi via WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>Hubungi Kami - PT Bahana Optimal Mandiri</title>
      </Helmet>

      <section className="bg-[hsl(var(--primary))] pt-24 pb-16 text-center px-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[hsl(var(--secondary))] mb-6">Hubungi Kami</h1>
        <p className="text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
          Kami siap melayani dan menjawab pertanyaan Anda terkait program ibadah dan kemitraan PT Bahana Optimal Mandiri.
        </p>
      </section>

      <section className="py-20 bg-[hsl(var(--background))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Contact Information */}
            <div className="space-y-12">
              <h2 className="text-3xl font-serif font-bold text-[hsl(var(--primary))] mb-8">Informasi Kontak</h2>
              
              <div className="space-y-8">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[hsl(var(--border))]">
                    <MapPin className="w-7 h-7 text-[hsl(var(--primary))]" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[hsl(var(--secondary))] mb-2">Kantor Pusat</h4>
                    <p className="text-[hsl(var(--muted-foreground))] leading-relaxed text-lg">
                      {settings.alamat}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[hsl(var(--border))]">
                    <Phone className="w-7 h-7 text-[hsl(var(--primary))]" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[hsl(var(--secondary))] mb-2">WhatsApp Konsultan</h4>
                    <a href={getWaLink(settings.admin_whatsapp || settings.telepon, "Halo BOM, saya ingin menghubungi konsultan")} target="_blank" rel="noreferrer" className="text-lg font-semibold text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors block">
                      {settings.admin_whatsapp || settings.telepon}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[hsl(var(--border))]">
                    <Mail className="w-7 h-7 text-[hsl(var(--primary))]" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[hsl(var(--secondary))] mb-2">Email</h4>
                    <a href={`mailto:${settings.email_notif}`} className="text-lg text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                      {settings.email_notif}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[hsl(var(--border))]">
                    <Clock className="w-7 h-7 text-[hsl(var(--primary))]" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[hsl(var(--secondary))] mb-2">Jam Operasional</h4>
                    <p className="text-lg text-[hsl(var(--muted-foreground))]">
                      Senin - Jumat: 08.00 - 17.00 WIB<br />
                      Sabtu: 08.00 - 12.00 WIB<br />
                      Minggu: Libur
                    </p>
                  </div>
                </div>
              </div>

              {/* Google Maps Embed using OpenStreetMap default placeholder since exact API keys aren't provided */}
              <div className="rounded-3xl overflow-hidden shadow-lg border border-[hsl(var(--border))] h-[250px]">
                <iframe 
                  title="Lokasi Kantor PT Bahana Optimal Mandiri"
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  scrolling="no" 
                  marginHeight="0" 
                  marginWidth="0" 
                  src="https://www.openstreetmap.org/export/embed.html?bbox=106.7000,-6.1800,106.7400,-6.1600&layer=mapnik&marker=-6.1700,106.7200" 
                  style={{ filter: 'grayscale(0.2) contrast(1.1)' }}
                ></iframe>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white border border-[hsl(var(--border))] rounded-3xl p-10 shadow-xl h-fit">
              <h2 className="text-2xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Kirim Pesan Langsung</h2>
              <p className="text-[hsl(var(--muted-foreground))] mb-8">Isi formulir ini dan konsultan kami akan menghubungi Anda segera.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Nama Lengkap *</label>
                  <input
                    type="text"
                    name="nama"
                    required
                    value={formData.nama}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-all"
                    placeholder="Masukkan nama Anda"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-all"
                      placeholder="nama@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">No. Telepon / WA *</label>
                    <input
                      type="tel"
                      name="telepon"
                      required
                      value={formData.telepon}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-all"
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[hsl(var(--secondary))] mb-2">Pesan *</label>
                  <textarea
                    name="pesan"
                    required
                    rows={6}
                    value={formData.pesan}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-all resize-none"
                    placeholder="Tuliskan pesan atau pertanyaan Anda di sini..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bom-btn-primary py-4 text-lg"
                >
                  {loading ? 'Mengirim...' : 'Kirim Pesan Sekarang'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default HubungiKamiPage;