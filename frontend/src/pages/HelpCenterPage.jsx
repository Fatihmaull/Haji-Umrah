import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, PlayCircle, MessageCircle, FileText, Search, ExternalLink } from 'lucide-react';

const HelpCenterPage = () => {
  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-5xl mx-auto pb-10">
      
      {/* Hero Search Section */}
      <div className="bg-[hsl(var(--dark-brown))] rounded-3xl p-10 md:p-16 text-center shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[hsl(var(--gold))] via-[hsl(var(--accent-gold))] to-[hsl(var(--gold))]"></div>
        <h1 className="text-[hsl(var(--gold))] mb-4">Pusat Bantuan NWH</h1>
        <p className="text-[hsl(var(--cream))]/80 text-lg mb-8 max-w-2xl mx-auto">Temukan panduan, tutorial video, dan artikel dokumentasi untuk memaksimalkan penggunaan Portal Sales & Ops Anda.</p>
        
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[hsl(var(--text-light))]" />
          <input 
            type="text" 
            placeholder="Cari topik bantuan (contoh: cara input jamaah)..." 
            className="w-full pl-14 pr-6 py-4 rounded-2xl text-[16px] border-2 border-[hsl(var(--gold))/0.5] focus:outline-none focus:border-[hsl(var(--gold))] bg-[hsl(var(--cream))] text-[hsl(var(--dark-brown))] shadow-lg"
          />
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="nwh-card-gold hover:-translate-y-2 cursor-pointer group">
          <CardContent className="p-6 md:p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--gold))]/10 flex items-center justify-center group-hover:bg-[hsl(var(--gold))] transition-colors duration-300">
              <BookOpen className="w-8 h-8 text-[hsl(var(--gold))] group-hover:text-[hsl(var(--dark-brown))]" />
            </div>
            <h3 className="font-bold">Panduan Memulai</h3>
            <p className="text-[hsl(var(--text-light))] text-sm">Pelajari dasar-dasar penggunaan aplikasi dari login hingga operasional.</p>
          </CardContent>
        </Card>
        
        <Card className="nwh-card-gold hover:-translate-y-2 cursor-pointer group">
          <CardContent className="p-6 md:p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--gold))]/10 flex items-center justify-center group-hover:bg-[hsl(var(--gold))] transition-colors duration-300">
              <PlayCircle className="w-8 h-8 text-[hsl(var(--gold))] group-hover:text-[hsl(var(--dark-brown))]" />
            </div>
            <h3 className="font-bold">Video Tutorial</h3>
            <p className="text-[hsl(var(--text-light))] text-sm">Tonton panduan langkah demi langkah visual untuk fitur-fitur kompleks.</p>
          </CardContent>
        </Card>

        <Card className="nwh-card-gold hover:-translate-y-2 cursor-pointer group">
          <CardContent className="p-6 md:p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--gold))]/10 flex items-center justify-center group-hover:bg-[hsl(var(--gold))] transition-colors duration-300">
              <MessageCircle className="w-8 h-8 text-[hsl(var(--gold))] group-hover:text-[hsl(var(--dark-brown))]" />
            </div>
            <h3 className="font-bold">Hubungi Support</h3>
            <p className="text-[hsl(var(--text-light))] text-sm">Butuh bantuan langsung? Tim support IT kami siap membantu Anda.</p>
          </CardContent>
        </Card>
      </div>

      {/* Featured Articles Section */}
      <div>
        <h3 className="mb-6 flex items-center gap-2"><FileText className="w-6 h-6 text-[hsl(var(--gold))]"/> Artikel Populer</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            "Cara Menambahkan Data Jamaah Baru dan NUP",
            "Panduan Memproses Pembayaran dan Mencetak Invoice",
            "Alur Persetujuan (Approval) Pencairan Komisi Agen",
            "Menggunakan Fitur Broadcast Pesan WhatsApp Massal",
            "Membaca Dashboard Prediktif Analytics",
            "Prosedur Keamanan Tanda Tangan Digital (TTE)"
          ].map((title, i) => (
            <div key={i} className="bg-[hsl(var(--card))] border border-[hsl(var(--gold))/0.3] p-4 rounded-xl flex justify-between items-center hover:bg-[hsl(var(--light-gold))]/30 cursor-pointer transition-colors group">
              <span className="font-semibold text-[hsl(var(--dark-brown))]">{title}</span>
              <ExternalLink className="w-4 h-4 text-[hsl(var(--gold))] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default HelpCenterPage;