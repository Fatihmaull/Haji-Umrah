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

  // High quality fallback images from Unsplash representing real Haji/Umrah contexts
  const FALLBACK_GALLERY = [
    { id: 'g1', judul: 'Keagungan Kaabah di Malam Hari', kategori: 'Makkah', file_path: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200', deskripsi: 'Jamaah melakukan tawaf mengelilingi Kaabah dengan khusyuk.' },
    { id: 'g2', judul: 'Kubah Hijau Masjid Nabawi', kategori: 'Madinah', file_path: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?q=80&w=1200', deskripsi: 'Masjid Nabawi, tempat peristirahatan terakhir Rasulullah SAW.' },
    { id: 'g3', judul: 'Prosesi Wukuf di Arafah', kategori: 'Haji', file_path: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?q=80&w=1200', deskripsi: 'Momen puncak ibadah Haji wukuf di padang Arafah.' },
    { id: 'g4', judul: 'Jamaah Umrah PT BOM di Makkah', kategori: 'Umrah', file_path: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=1200', deskripsi: 'Kekompakan rombongan jamaah umrah PT Bahana Optimal Mandiri.' },
    { id: 'g5', judul: 'Ziarah Jabal Rahmah', kategori: 'Makkah', file_path: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?q=80&w=1200', deskripsi: 'Bukit kasih sayang tempat bertemunya Adam dan Hawa.' },
    { id: 'g6', judul: 'Payung Elektrik Masjid Nabawi', kategori: 'Madinah', file_path: 'https://images.unsplash.com/photo-1597843786271-2b629b35431b?q=80&w=1200', deskripsi: 'Kemegahan arsitektur payung raksasa di pelataran Masjid Nabawi.' },
    { id: 'g7', judul: 'Bimbingan Manasik Haji', kategori: 'Haji', file_path: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=1200', deskripsi: 'Pembekalan tata cara ibadah secara detail sebelum keberangkatan.' },
    { id: 'g8', judul: 'Rombongan Umrah di Madinah', kategori: 'Umrah', file_path: 'https://images.unsplash.com/photo-1590076215667-873d96c89ab4?q=80&w=1200', deskripsi: 'Kebersamaan jamaah saat melakukan ziarah di kota Madinah.' }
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
          setGalleryItems(records);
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
    { key: 'Umrah', label: 'Umrah' },
    { key: 'Haji', label: 'Haji' },
    { key: 'Makkah', label: 'Makkah' },
    { key: 'Madinah', label: 'Madinah' }
  ];

  const filteredItems = galleryItems.filter(item => {
    if (filterCategory === 'ALL') return true;
    return (item.kategori || '').toUpperCase() === filterCategory.toUpperCase();
  });

  return (
    <PublicLayout>
      <Helmet>
        <title>Galeri Perjalanan Suci - PT Bahana Optimal Mandiri</title>
        <meta name="description" content="Kumpulan dokumentasi foto dan video momen berharga perjalanan ibadah Haji & Umrah jamaah PT Bahana Optimal Mandiri." />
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
                const imgUrl = item.file_path.startsWith('http') ? item.file_path : pb.files.getURL(item, item.file_path);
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
