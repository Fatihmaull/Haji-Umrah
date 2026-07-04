import React from 'react';
import { Helmet } from 'react-helmet';
import PublicLayout from '@/components/PublicLayout.jsx';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/hooks/useSettings.js';

const catalogItems = [
  {
    id: 1,
    title: 'Keagungan Masjidil Haram',
    description: 'Rasakan kedekatan spiritual dengan layanan VIP di ring 1 Masjidil Haram.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/472b041d543e7c3376601416280813f0.jpg',
    span: 'col-span-1 md:col-span-2 row-span-2'
  },
  {
    id: 2,
    title: 'Ketenangan Madinah',
    description: 'Ziarah makam Rasulullah dengan fasilitas premium.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/291711497b66059e6bf7826763386370.jpg',
    span: 'col-span-1 row-span-1'
  },
  {
    id: 3,
    title: 'Kekhusyukan Ihram',
    description: 'Bimbingan ibadah intensif dari muthawwif berpengalaman.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/5730e98399e5cbb9fe6a9cbce365e0f5.jpg',
    span: 'col-span-1 row-span-1'
  },
  {
    id: 4,
    title: 'Ziarah Sejarah Islam',
    description: 'Mengunjungi Jabal Nur, Jabal Tsur, Arafah, Muzdalifah, dan Mina.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/22f18f1f50a80e14dbcb4ad624ef84a6.jpg',
    span: 'col-span-1 md:col-span-2 row-span-1'
  },
  {
    id: 5,
    title: 'Muhasabah di Arafah',
    description: 'Program haji khusus dengan fasilitas tenda maktab premium.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/1893412a80c6fa507be554094c3e1131.jpg',
    span: 'col-span-1 md:col-span-2 row-span-1'
  },
  {
    id: 6,
    title: 'Kebersamaan Jamaah',
    description: 'Perjalanan penuh ukhuwah bersama Nur Wisata Haramain.',
    image: 'https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/3557003d78d6651004974f23b94eeeb6.jpg',
    span: 'col-span-1 row-span-1'
  }
];

const PaketKatalogPage = () => {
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

  return (
    <PublicLayout>
      <Helmet>
        <title>Katalog Perjalanan - Nur Wisata Haramain</title>
        <meta name="description" content="Galeri momen indah perjalanan umrah dan haji bersama Nur Wisata Haramain." />
      </Helmet>

      <div className="pt-24 pb-16 bg-[hsl(var(--background))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6">Momen Berharga di Tanah Suci</h1>
            <p className="text-lg text-[hsl(var(--muted-foreground))]">
              Lihat sekilas pengalaman spiritual jamaah kami bersama layanan terbaik dari PT Bahana Optimal Mandiri.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-[250px] gap-6">
            {catalogItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative group overflow-hidden rounded-2xl ${item.span}`}
              >
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-300 z-10" />
                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                <div className="absolute inset-0 z-20 p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                  <h3 className="text-2xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-white/80 text-sm mb-4 line-clamp-2">{item.description}</p>
                  <div className="flex items-center gap-3">
                    <Link to="/paket" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:brightness-110 transition-all">
                      Lihat Detail
                    </Link>
                    <a href={getWaLink(settings.admin_whatsapp || settings.telepon, "Halo BOM, saya ingin bertanya mengenai paket perjalanan")} className="inline-flex items-center justify-center w-10 h-10 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all backdrop-blur-sm" aria-label="Hubungi Kami">
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-20 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left shadow-lg">
            <div>
              <h2 className="text-3xl font-bold mb-3">Siap Merencanakan Perjalanan Anda?</h2>
              <p className="text-[hsl(var(--muted-foreground))] max-w-xl">
                Dapatkan bimbingan gratis untuk memilih paket umrah atau haji yang paling sesuai dengan kebutuhan Anda dan keluarga.
              </p>
            </div>
            <div className="flex-shrink-0">
              <a href={getWaLink(settings.admin_whatsapp || settings.telepon, "Halo BOM, saya ingin konsultasi mengenai rencana ibadah")} className="bom-btn-primary text-lg px-8">
                Konsultasi Sekarang <ArrowRight className="w-5 h-5 ml-2 inline" />
              </a>
            </div>
          </div>

        </div>
      </div>
    </PublicLayout>
  );
};

export default PaketKatalogPage;