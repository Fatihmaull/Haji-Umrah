import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import PublicLayout from '@/components/PublicLayout.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, SlidersHorizontal, Image as ImageIcon } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Skeleton } from '@/components/ui/skeleton';

const GalleryPage = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [activeImage, setActiveImage] = useState(null);

  // High quality local images from client folders
  const FALLBACK_GALLERY = [
    // Dokumentasi galeri
    { id: 'g1', judul: 'Dokumentasi Rombongan Keberangkatan', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/27JAN%20A.jpg', deskripsi: 'Kebersamaan dan kekhusyukan jamaah saat melakukan prosesi ibadah di kota suci Makkah.' },
    { id: 'g2', judul: 'Kekompakan Rombongan Jamaah', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/27JAN%20B.jpg', deskripsi: 'Foto bersama seluruh rombongan jamaah PT Nur Wisata Haramain.' },
    { id: 'g3', judul: 'Ziarah Tempat Bersejarah Makkah', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/27JAN%20C.jpg', deskripsi: 'Rombongan jamaah menyusuri tempat-tempat bersejarah di sekitar Makkah.' },
    { id: 'g4', judul: 'Bimbingan Ibadah Madinah', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/29JAN%20A.jpg', deskripsi: 'Pendampingan langsung oleh muthawif profesional selama di Madinah.' },
    { id: 'g5', judul: 'Kekhusyukan Ibadah di Masjid Nabawi', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/29JAN%20B.jpg', deskripsi: 'Suasana jamaah saat beribadah di pelataran Masjid Nabawi.' },
    { id: 'g6', judul: 'Ziarah Raudhah Madinah', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/29JAN%20C.jpg', deskripsi: 'Momen penuh haru saat jamaah bersiap memasuki taman surga Raudhah.' },
    { id: 'g7', judul: 'Kunjungan Jabal Uhud', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/29JAN%20D.jpg', deskripsi: 'Ziarah dan doa bersama mengenang para syuhada perang Uhud.' },
    { id: 'g8', judul: 'Ziarah Masjid Quba', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/29JAN%20E.jpg', deskripsi: 'Rombongan melakukan salat sunnah di masjid pertama yang dibangun Rasulullah.' },
    { id: 'g9', judul: 'Tawaf Wada Rombongan', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/30JAN%20A.jpg', deskripsi: 'Prosesi tawaf perpisahan yang penuh haru di depan Kaabah.' },
    { id: 'g10', judul: 'Foto Bersama di Masjidil Haram', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/30JAN%20B.jpg', deskripsi: 'Momen kebersamaan jamaah di pelataran luar Masjidil Haram.' },
    { id: 'g11', judul: 'Ziarah Jabal Tsur', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/30JAN%20C.jpg', deskripsi: 'Melihat dari dekat bukit tempat persembunyian Rasulullah dan Abu Bakar.' },
    { id: 'g12', judul: 'Kondisi Jamaah yang Sehat & Ceria', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/30JAN%20D.jpg', deskripsi: 'Kebahagiaan terpancar dari wajah jamaah selama mengikuti rangkaian ibadah.' },
    { id: 'g13', judul: 'Kolektif Manasik Sebelum Pulang', kategori: 'Dokumentasi', file_path: '/images/Dokumentasi%20galeri/30JAN%20E.jpg', deskripsi: 'Evaluasi dan konsolidasi rombongan sebelum perjalanan kembali ke tanah air.' },

    // Fasilitas Bus & Pesawat
    { id: 'g14', judul: 'Bus Eksekutif Premium', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Bus/28JAN%20A.jpg', deskripsi: 'Layanan transportasi bus AC eksekutif terbaru yang nyaman selama di Arab Saudi.' },
    { id: 'g15', judul: 'Interior Bus Nyaman', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Bus/28JAN%20B.jpg', deskripsi: 'Kursi ergonomis dan fasilitas memadai memastikan kenyamanan perjalanan antar kota.' },
    { id: 'g16', judul: 'Transportasi Rombongan VIP', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Bus/28JAN%20C.jpg', deskripsi: 'Armada bus modern yang siap mengantar jamaah ke tempat-tempat ziarah.' },
    { id: 'g17', judul: 'Fasilitas Perjalanan Eksklusif', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Bus/28JAN%20D.jpg', deskripsi: 'Keamanan dan kenyamanan terbaik bagi para tamu Allah.' },
    { id: 'g18', judul: 'Penerbangan Langsung Premium', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Pesawat/31JAN%20A.jpg', deskripsi: 'Fasilitas kabin pesawat premium dengan maskapai terbaik kelas dunia.' },
    { id: 'g19', judul: 'Layanan Maskapai Terbaik', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Pesawat/31JAN%20B.jpg', deskripsi: 'Penerbangan langsung (direct flight) ke Jeddah/Madinah untuk meminimalkan lelah.' },
    { id: 'g20', judul: 'Kenyamanan Selama Penerbangan', kategori: 'Fasilitas', file_path: '/images/Fasilitas%20Pesawat/31JAN%20C.jpg', deskripsi: 'Pelayanan ramah dan makanan halal selama penerbangan suci Anda.' },

    // Umrah Private Keluarga
    { id: 'g21', judul: 'Layanan Umrah Private Keluarga', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20A.jpg', deskripsi: 'Paket umrah eksklusif yang dirancang khusus untuk kenyamanan keluarga Anda.' },
    { id: 'g22', judul: 'Kekompakan Keluarga di Makkah', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20B.jpg', deskripsi: 'Momen ibadah bersama keluarga dengan pendampingan muthawif privat.' },
    { id: 'g23', judul: 'Ziarah Eksklusif Privat', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20C.jpg', deskripsi: 'Kunjungan tempat bersejarah menggunakan transportasi privat berkapasitas memadai.' },
    { id: 'g24', judul: 'Kenyamanan Ibadah Bersama Anak', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20D.jpg', deskripsi: 'Program santai yang aman dan ramah untuk anak-anak serta lansia.' },
    { id: 'g25', judul: 'Pendampingan Penuh (Private Guide)', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20E.jpg', deskripsi: 'Bimbingan manasik dan ibadah yang lebih personal dan intim.' },
    { id: 'g26', judul: 'Hotel Dekat Masjidil Haram', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20F.jpg', deskripsi: 'Akses mudah dan cepat ke masjid untuk seluruh anggota keluarga.' },
    { id: 'g27', judul: 'Momen Spesial Keluarga di Tanah Suci', kategori: 'Umrah Private', file_path: '/images/Umrah%20Private%20Keluarga/2JAN%20G.jpg', deskripsi: 'Mengukir kenangan indah dan berkah bersama orang-orang tercinta.' },

    // Voucher Diskon
    { id: 'g28', judul: 'Voucher Diskon Kemitraan', kategori: 'Promo', file_path: '/images/Voucher%20Diskon/VOUCHER_.jpg', deskripsi: 'Potongan harga khusus untuk pendaftaran agen baru dan kelompok jamaah.' },

    // Sosial Media
    { id: 'g29', judul: 'Ikuti Instagram Kami', kategori: 'Sosial Media Kita', file_path: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80', deskripsi: 'Dapatkan update terbaru mengenai promo dan dokumentasi di Instagram.', link: 'https://www.instagram.com/nurwisataharamain?igsh=NWJ3c3BvMGF4d3o3' },
    { id: 'g30', judul: 'Ikuti TikTok Kami', kategori: 'Sosial Media Kita', file_path: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800&q=80', deskripsi: 'Tonton video-video menarik seputar manasik dan perjalanan kami di TikTok.', link: 'https://www.tiktok.com/@nurwisata.haramain?_r=1&_t=ZS-97k7a5S7WoD' }
  ];

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const records = await pb.collection('nwh_gallery').getFullList({
          sort: 'urutan,-created_at',
          filter: 'active = 1',
          $autoCancel: false
        });
        if (records.length > 0) {
          const socialMediaItems = FALLBACK_GALLERY.filter(item => item.kategori === 'Sosial Media Kita');
          setGalleryItems([...records, ...socialMediaItems]);
        } else {
          setGalleryItems(FALLBACK_GALLERY);
        }
      } catch (error) {
        console.error("Failed to fetch gallery:", error);
        setGalleryItems(FALLBACK_GALLERY);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const categories = [
    { key: 'ALL', label: 'Semua Momen' },
    { key: 'Dokumentasi', label: 'Dokumentasi Perjalanan' },
    { key: 'Umrah Private', label: 'Umrah Private' },
    { key: 'Fasilitas', label: 'Fasilitas & Layanan' },
    { key: 'Promo', label: 'Promo & Voucher' },
    { key: 'Sosial Media Kita', label: 'Sosial Media Kita' }
  ];

  const filteredItems = galleryItems.filter(item => {
    if (filterCategory === 'ALL') return true;
    return (item.kategori || '').toUpperCase() === filterCategory.toUpperCase();
  });

  return (
    <PublicLayout>
      <Helmet>
        <title>Galeri Perjalanan Suci - PT Nur Wisata Haramain</title>
        <meta name="description" content="Kumpulan dokumentasi foto dan video momen berharga perjalanan ibadah Haji & Umrah jamaah PT Nur Wisata Haramain." />
      </Helmet>

      {/* Hero Header */}
      <section className="bg-[hsl(var(--secondary))] text-white pt-40 pb-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(var(--primary))]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[hsl(var(--primary))] mb-6">Galeri Perjalanan Suci</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
            Menyaksikan kembali kebahagiaan, kedamaian, dan kekhusyukan para tamu Allah dalam menunaikan ibadah di Makkah dan Madinah.
          </p>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="bg-white border-b border-[hsl(var(--border))] sticky top-[72px] z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-center">
          <div className="flex bg-[hsl(var(--muted))] p-1 rounded-xl w-full md:w-auto overflow-x-auto whitespace-nowrap scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.key}
                onClick={() => setFilterCategory(cat.key)}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${filterCategory === cat.key ? 'bg-white text-[hsl(var(--primary))] shadow-sm' : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-16 bg-[hsl(var(--background))] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                <div key={n} className="bg-white rounded-3xl p-3 border border-[hsl(var(--border))]">
                  <Skeleton className="h-64 w-full rounded-2xl mb-3" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-[hsl(var(--border))] max-w-xl mx-auto shadow-sm">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ImageIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-[hsl(var(--secondary))] mb-2">Galeri Kosong</h3>
              <p className="text-[hsl(var(--muted-foreground))]">Belum ada dokumentasi untuk kategori ini.</p>
            </div>
          ) : (
            <motion.div 
              layout 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              {filteredItems.map(item => {
                const imgUrl = (item.file_path.startsWith('http') || item.file_path.startsWith('/')) ? item.file_path : pb.files.getURL(item, item.file_path);
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="group relative bg-white border border-[hsl(var(--border))] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
                    onClick={() => setActiveImage({ ...item, imgUrl })}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                      <img 
                        src={imgUrl} 
                        alt={item.judul} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-transform duration-300">
                          <Maximize2 className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-[hsl(var(--secondary))]/80 backdrop-blur-md text-[hsl(var(--primary))] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        {item.kategori}
                      </div>
                    </div>
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <h4 className="text-base font-bold text-[hsl(var(--secondary))] mb-1 line-clamp-1">{item.judul}</h4>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] line-clamp-2 leading-relaxed">
                          {item.deskripsi || 'Dokumentasi perjalanan Haji & Umrah PT Bahana Optimal Mandiri.'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* Lightbox / Modal */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 md:p-8"
            onClick={() => setActiveImage(null)}
          >
            <button 
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
              onClick={() => setActiveImage(null)}
            >
              <X className="w-6 h-6" />
            </button>
            <div 
              className="max-w-5xl w-full flex flex-col md:flex-row items-center gap-8 bg-white/5 backdrop-blur-sm rounded-3xl p-6 md:p-8 border border-white/10"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-full md:w-3/5 aspect-video md:aspect-[4/3] rounded-2xl overflow-hidden bg-black/40">
                <img 
                  src={activeImage.imgUrl} 
                  alt={activeImage.judul} 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="w-full md:w-2/5 text-white">
                <span className="inline-block bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
                  {activeImage.kategori}
                </span>
                <h3 className="text-2xl md:text-3xl font-serif font-bold mb-4 leading-tight">
                  {activeImage.judul}
                </h3>
                <p className="text-sm md:text-base text-white/80 leading-relaxed mb-6">
                  {activeImage.deskripsi || 'Dokumentasi perjalanan ibadah Haji & Umrah PT Bahana Optimal Mandiri.'}
                </p>
                {activeImage.link && (
                  <a 
                    href={activeImage.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] font-bold px-6 py-3 rounded-xl mb-6 hover:brightness-110 transition-all"
                  >
                    Buka Tautan
                  </a>
                )}
                <div className="pt-6 border-t border-white/10 text-xs text-white/60">
                  Diambil pada program keberangkatan PT BOM
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PublicLayout>
  );
};

export default GalleryPage;
