import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, Youtube } from 'lucide-react';
import MakkahTime from '@/components/MakkahTime.jsx';
import IndonesiaTime from '@/components/IndonesiaTime.jsx';
import { useSettings } from '@/hooks/useSettings.js';

const Footer = () => {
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
    <footer className="bg-[hsl(var(--secondary))] text-white pt-20 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[hsl(var(--primary))] rounded-lg flex items-center justify-center font-bold text-[hsl(var(--secondary))] text-xl">
                B
              </div>
              <div>
                <h3 className="text-[16px] font-poppins font-bold text-[hsl(var(--primary))] leading-tight m-0 p-0">{settings.nama_perusahaan}</h3>
                <p className="text-[10px] text-white/70 uppercase tracking-widest font-medium m-0 p-0">Izin PPIU U.22/2022</p>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              Penyelenggara Perjalanan Ibadah Umrah & Haji Khusus resmi yang berkomitmen memberikan pelayanan terbaik untuk tamu Allah.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--secondary))] transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--secondary))] transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--secondary))] transition-colors" aria-label="YouTube">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-poppins font-semibold text-[hsl(var(--primary))] mb-6">Tautan Cepat</h4>
            <ul className="space-y-4">
              <li><Link to="/paket" className="text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">Paket Umrah</Link></li>
              <li><Link to="/tentang-kami" className="text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">Tentang Kami</Link></li>
              <li><Link to="/kemitraan-agen" className="text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">Kemitraan Agen</Link></li>
              <li><Link to="/faq" className="text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-poppins font-semibold text-[hsl(var(--primary))] mb-6">Hubungi Kami</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-white/70">
                <MapPin className="w-5 h-5 text-[hsl(var(--primary))] shrink-0" />
                <span>{settings.alamat}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Phone className="w-5 h-5 text-[hsl(var(--primary))] shrink-0" />
                <a href={getWaLink(settings.admin_whatsapp || settings.telepon, "Assalamualaikum Admin BOM")} className="hover:text-[hsl(var(--primary))] transition-colors">{settings.admin_whatsapp || settings.telepon}</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Mail className="w-5 h-5 text-[hsl(var(--primary))] shrink-0" />
                <a href={`mailto:${settings.email_notif}`} className="hover:text-[hsl(var(--primary))] transition-colors">{settings.email_notif}</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-poppins font-semibold text-[hsl(var(--primary))] mb-6">Jam Operasional</h4>
            <ul className="space-y-4 text-sm text-white/70">
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span>Senin - Jumat</span>
                <span>08:00 - 17:00</span>
              </li>
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span>Sabtu</span>
                <span>08:00 - 12:00</span>
              </li>
              <li className="flex justify-between pb-2 text-red-400">
                <span>Minggu</span>
                <span>Tutup</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Time Displays */}
        <div className="pt-8 pb-8 border-t border-white/10 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
          <div className="flex flex-wrap gap-4 w-full xl:w-auto ml-auto justify-end">
            <IndonesiaTime />
            <MakkahTime />
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/50 text-sm">
            &copy; {new Date().getFullYear()} {settings.nama_perusahaan}. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-white/50">
            <Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
