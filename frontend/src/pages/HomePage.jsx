import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Star, Users, CheckCircle2 } from 'lucide-react';
import PublicLayout from '@/components/PublicLayout.jsx';
import { motion } from 'framer-motion';
import { useSettings } from '@/hooks/useSettings.js';

const HomePage = () => {
  const { settings } = useSettings();

  return (
    <PublicLayout>
      <Helmet>
        <title>{settings.nama_perusahaan} - Penyelenggara Resmi Umrah & Haji</title>
      </Helmet>

      {/* Hero Section */}
      <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=2070&auto=format&fit=crop"
            alt="Kaaba"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(var(--secondary))]/90 via-[hsl(var(--secondary))]/70 to-[hsl(var(--secondary))]/90"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-white flex flex-col items-center">
          <motion.img 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}
            src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
            alt="Nur Wisata Haramain" 
            className="h-[120px] md:h-[180px] w-auto object-contain mb-8 drop-shadow-2xl brightness-110"
          />
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[hsl(var(--primary))]/30 bg-[hsl(var(--secondary))]/50 backdrop-blur-md text-[hsl(var(--primary))] text-sm font-bold tracking-widest uppercase mb-8"
          >
            <Shield className="w-4 h-4" />
            Izin Resmi Kemenag U.22/2022
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold font-poppins mb-6 leading-tight max-w-5xl mx-auto text-white"
          >
            {settings.nama_perusahaan} <br/>
            <span className="text-[hsl(var(--primary))]">Penyelenggara Resmi Umrah & Haji</span>
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mt-10"
          >
            <Link to="/paket" className="bom-btn-primary px-8 py-4 text-lg group">
              Lihat Paket Umrah
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/daftar" className="bom-btn-secondary bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] hover:bg-yellow-500 border-0 px-8 py-4 text-lg">
              Daftar Jamaah
            </Link>
            <Link to="/kemitraan-agen" className="bom-btn-secondary bg-white text-[hsl(var(--secondary))] hover:bg-gray-100 px-8 py-4 text-lg">
              Daftar Agen
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-20 bg-white border-b border-[hsl(var(--border))]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[hsl(var(--secondary))] mb-4">
              Menyaksikan Perjalanan Suci
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto">
              Simak dokumentasi perjalanan ibadah Haji & Umrah bersama PT Bahana Optimal Mandiri. Kepercayaan dan kenyamanan Anda adalah prioritas kami.
            </p>
          </div>
          <div className="relative aspect-video w-full max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-gray-100 border border-gray-100">
            <iframe 
              src="https://www.youtube.com/embed/Mw004-RePqs" 
              title="Dokumentasi Perjalanan Suci Haji & Umrah" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin" 
              allowFullScreen 
              loading="lazy"
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      </section>

      {/* Brands Bento Grid */}
      <section className="py-24 bg-[hsl(var(--background))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-[hsl(var(--secondary))] mb-4">Layanan Utama Kami</h2>
            <p className="text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto">Dua pilihan layanan unggulan yang dirancang khusus untuk memenuhi kebutuhan perjalanan ibadah Anda.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 bg-white rounded-3xl p-10 shadow-lg border border-gray-100 relative overflow-hidden group">
              <div className="relative z-10">
                <div className="w-16 h-16 bg-[hsl(var(--secondary))] rounded-2xl flex items-center justify-center mb-8 shadow-md">
                  <Star className="w-8 h-8 text-[hsl(var(--primary))]" />
                </div>
                <h3 className="text-3xl font-poppins font-bold text-[hsl(var(--secondary))] mb-4">Badar Haji & Umrah</h3>
                <p className="text-[hsl(var(--muted-foreground))] text-lg mb-8 max-w-lg">
                  Layanan kelas premium (VIP) dengan akomodasi hotel bintang 5 di Ring 1, penerbangan direct, dan fasilitas eksklusif.
                </p>
                <Link to="/paket?brand=badar" className="inline-flex items-center text-[hsl(var(--primary))] font-semibold hover:underline">
                  Lihat Paket Badar <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-2 bg-[hsl(var(--secondary))] text-white rounded-3xl p-10 shadow-lg relative overflow-hidden group">
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-16 h-16 bg-[hsl(var(--primary))] rounded-2xl flex items-center justify-center mb-8 shadow-md">
                  <Users className="w-8 h-8 text-[hsl(var(--secondary))]" />
                </div>
                <h3 className="text-3xl font-poppins font-bold text-white mb-4">Nur Wisata Haramain</h3>
                <p className="text-white/70 text-lg mb-8 flex-1">
                  Layanan umrah terjangkau dengan kualitas prima. Sangat cocok untuk rombongan keluarga atau majelis taklim.
                </p>
                <Link to="/paket?brand=nwh" className="inline-flex items-center text-[hsl(var(--primary))] font-semibold hover:underline mt-auto">
                  Lihat Paket NWH <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default HomePage;