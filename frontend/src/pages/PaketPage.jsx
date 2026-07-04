import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import PublicLayout from '@/components/PublicLayout.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { Phone, Calendar, Clock, CheckCircle2, Search, SlidersHorizontal } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { useSettings } from '@/hooks/useSettings.js';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

const PaketPage = () => {
  const { settings } = useSettings();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');

  const getWaLink = (num, text = '') => {
    if (!num) return '#';
    let clean = num.replace(/[\s\-\(\)\+]/g, '');
    if (clean.startsWith('0')) {
      clean = '62' + clean.slice(1);
    }
    const query = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${clean}${query}`;
  };

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const records = await pb.collection('nwh_paket').getFullList({
          sort: '-created',
          $autoCancel: false
        });
        setPackages(records);
      } catch (error) {
        console.error("Failed to fetch packages:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  const filteredPackages = packages.filter(pkg => {
    if (pkg.status === 'suspended' || pkg.status === 'nonactive') return false;
    const matchesSearch = (pkg.nama_paket || pkg.nama || '').toLowerCase().includes(search.toLowerCase());
    const matchesBrand = brandFilter === 'ALL' || (pkg.brand || '').toLowerCase() === brandFilter.toLowerCase();
    return matchesSearch && matchesBrand;
  });

  return (
    <PublicLayout>
      <Helmet>
        <title>Paket Umrah & Haji - PT Bahana Optimal Mandiri</title>
        <meta name="description" content="Pilih paket perjalanan ibadah Umrah dan Haji Khusus terbaik dari PT Bahana Optimal Mandiri." />
      </Helmet>

      {/* Hero Section */}
      <section className="bg-[hsl(var(--primary))] text-white pt-40 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[hsl(var(--secondary))] mb-6">Pilihan Paket Ibadah</h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto">
            Temukan paket Umrah dan Haji Khusus yang sesuai dengan kebutuhan Anda. Kami menghadirkan kenyamanan dan kekhusyukan untuk setiap tamu Allah.
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="bg-white border-b border-[hsl(var(--border))] sticky top-[72px] z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex bg-[hsl(var(--muted))] p-1 rounded-xl w-full md:w-auto">
              {['ALL', 'Badar', 'NWH'].map(brand => (
                <button 
                  key={brand}
                  onClick={() => setBrandFilter(brand)}
                  className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all ${brandFilter === brand ? 'bg-white text-[hsl(var(--primary))] shadow-sm' : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}
                >
                  {brand === 'ALL' ? 'Semua Paket' : brand}
                </button>
              ))}
            </div>
            
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <input 
                type="text"
                placeholder="Cari nama paket..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[hsl(var(--border))] focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none text-sm text-[hsl(var(--foreground))]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Package Grid */}
      <section className="py-16 bg-[hsl(var(--background))] min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1,2,3,4,5,6].map(n => (
                <div key={n} className="bg-white rounded-3xl p-4 border border-[hsl(var(--border))]">
                  <Skeleton className="h-56 w-full rounded-2xl mb-4" />
                  <Skeleton className="h-8 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6 mb-6" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-[hsl(var(--muted))] rounded-full flex items-center justify-center mx-auto mb-6">
                <SlidersHorizontal className="w-10 h-10 text-[hsl(var(--muted-foreground))]" />
              </div>
              <h3 className="text-2xl font-serif text-[hsl(var(--secondary))] mb-2">Paket Tidak Ditemukan</h3>
              <p className="text-[hsl(var(--muted-foreground))]">Cobalah mengubah filter pencarian Anda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPackages.map(pkg => (
                <Dialog key={pkg.id}>
                  <div className="bg-white border border-[hsl(var(--border))] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
                    <div className="relative h-60 overflow-hidden">
                      {pkg.foto ? (
                        <img src={(pkg.foto.startsWith('http') || pkg.foto.startsWith('/')) ? pkg.foto : pb.files.getURL(pkg, pkg.foto)} alt={pkg.nama_paket} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 font-medium">Tanpa Gambar</span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-[hsl(var(--secondary))]/90 backdrop-blur-md text-[hsl(var(--primary))] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                        {pkg.brand}
                      </div>
                    </div>
                    
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-2xl font-serif font-bold text-[hsl(var(--secondary))] mb-3 line-clamp-2">{pkg.nama_paket}</h3>
                      
                      <div className="flex items-center gap-4 text-sm font-medium text-[hsl(var(--muted-foreground))] mb-5 pb-5 border-b border-[hsl(var(--border))]">
                        <span className="flex items-center gap-1.5 bg-[hsl(var(--muted))] px-3 py-1 rounded-lg text-[hsl(var(--foreground))]"><Clock className="w-4 h-4 text-[hsl(var(--primary))]" /> {pkg.durasi_hari || '-'} Hari</span>
                        <span className="flex items-center gap-1.5 bg-[hsl(var(--muted))] px-3 py-1 rounded-lg text-[hsl(var(--foreground))]"><Calendar className="w-4 h-4 text-[hsl(var(--primary))]" /> Terjadwal</span>
                      </div>
                      
                      <div className="space-y-2.5 mb-6 flex-1">
                        {pkg.fasilitas ? pkg.fasilitas.split(',').slice(0, 3).map((feat, i) => (
                          <div key={i} className="flex items-start text-sm text-[hsl(var(--foreground))]">
                            <CheckCircle2 className="w-4 h-4 text-[hsl(var(--primary))] mr-2.5 shrink-0 mt-0.5" /> 
                            <span>{feat.trim()}</span>
                          </div>
                        )) : (
                          <p className="text-sm text-[hsl(var(--muted-foreground))]">Fasilitas standar paket ibadah.</p>
                        )}
                      </div>
                      
                      <div className="mt-auto">
                        <p className="text-xs text-[hsl(var(--muted-foreground))] font-medium uppercase tracking-wider mb-1">Harga Paket</p>
                        <p className="text-2xl font-bold text-[hsl(var(--primary))] mb-5">{formatRp(pkg.harga)}</p>
                        
                        <div className="flex gap-3">
                          <DialogTrigger asChild>
                            <button className="flex-1 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] font-semibold py-3 rounded-xl hover:bg-gray-200 transition-colors">
                              Detail
                            </button>
                          </DialogTrigger>
                          <a 
                            href={getWaLink(settings.admin_whatsapp || settings.telepon, `Halo BOM, saya tertarik dengan ${pkg.nama_paket}`)} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex-1 bom-btn-primary py-3"
                          >
                            Hubungi
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <DialogContent className="max-w-2xl bg-white p-0 overflow-hidden rounded-3xl border-none">
                    <div className="h-64 relative">
                      {pkg.foto ? (
                        <img src={(pkg.foto.startsWith('http') || pkg.foto.startsWith('/')) ? pkg.foto : pb.files.getURL(pkg, pkg.foto)} alt={pkg.nama_paket} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-200" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--secondary))]/90 to-transparent flex items-end p-8">
                        <DialogTitle className="text-3xl font-serif font-bold text-white leading-tight m-0">{pkg.nama_paket}</DialogTitle>
                      </div>
                    </div>
                    <div className="p-8">
                      <div className="flex flex-wrap gap-4 mb-8 pb-6 border-b border-[hsl(var(--border))]">
                        <div className="bg-[hsl(var(--primary))]/10 text-[hsl(var(--secondary))] px-4 py-2 rounded-xl font-bold text-xl">
                          {formatRp(pkg.harga)}
                        </div>
                        <div className="flex items-center gap-2 bg-[hsl(var(--muted))] px-4 py-2 rounded-xl font-medium text-[hsl(var(--foreground))]">
                          <Clock className="w-5 h-5 text-[hsl(var(--primary))]" /> {pkg.durasi_hari || '-'} Hari Perjalanan
                        </div>
                        <div className="flex items-center gap-2 bg-[hsl(var(--secondary))] text-[hsl(var(--primary))] px-4 py-2 rounded-xl font-medium">
                          Brand {pkg.brand}
                        </div>
                      </div>

                      <DialogDescription className="text-base text-[hsl(var(--foreground))] leading-relaxed mb-8">
                        {pkg.deskripsi || "Tidak ada deskripsi detail untuk paket ini."}
                      </DialogDescription>

                      <h4 className="text-lg font-bold text-[hsl(var(--secondary))] mb-4">Fasilitas Termasuk:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                        {pkg.fasilitas ? pkg.fasilitas.split(',').map((feat, i) => (
                          <div key={i} className="flex items-center text-sm font-medium text-[hsl(var(--foreground))] bg-[hsl(var(--muted))] p-3 rounded-lg">
                            <CheckCircle2 className="w-5 h-5 text-[hsl(var(--primary))] mr-3 shrink-0" /> 
                            {feat.trim()}
                          </div>
                        )) : (
                          <p className="text-sm text-[hsl(var(--muted-foreground))]">Fasilitas standar</p>
                        )}
                      </div>

                      <a 
                        href={getWaLink(settings.admin_whatsapp || settings.telepon, `Halo BOM, saya ingin mendaftar ${pkg.nama_paket}`)} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="w-full bom-btn-primary py-4 text-lg justify-center shadow-xl shadow-[hsl(var(--primary))]/20"
                      >
                        Daftar Paket Ini Sekarang
                      </a>
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};

export default PaketPage;