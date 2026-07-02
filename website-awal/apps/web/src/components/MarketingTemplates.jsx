import React from 'react';

// Static Template: Web Banner (1200x400)
export const WebBannerTemplate = () => {
  return (
    <div className="w-[1200px] h-[400px] relative overflow-hidden bg-[hsl(var(--primary))] flex items-center shrink-0 border border-border shadow-md">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[hsl(var(--secondary))] rounded-full mix-blend-multiply filter blur-[80px] opacity-30 transform translate-x-1/3 -translate-y-1/4"></div>
      
      <div className="relative z-10 flex w-full px-20 items-center justify-between">
        <div className="max-w-[600px]">
          <div className="inline-block px-4 py-1.5 rounded-full bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] font-bold text-sm tracking-wider uppercase mb-6">
            Promo Spesial Musim Ini
          </div>
          <h1 className="text-5xl font-serif text-white font-bold leading-tight mb-4">
            Perjalanan Suci Menuju <span className="text-[hsl(var(--secondary))]">Baitullah</span>
          </h1>
          <p className="text-xl text-white/90 mb-8 font-medium">
            Layanan Haji dan Umrah Terpercaya. Fasilitas Premium, Pendampingan Maksimal.
          </p>
          <div className="flex items-center gap-4">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/b5d2851c410108251f324d5f70203be7.webp" 
              alt="Logo" 
              className="h-16 w-auto bg-white p-2 rounded-xl"
            />
            <div>
              <p className="text-white font-bold text-lg font-serif">PT. Nur Wisata Haramain</p>
              <p className="text-[hsl(var(--secondary))] font-medium text-sm">Resmi Kemenag RI</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute right-0 bottom-0 h-full w-[400px] opacity-20 pointer-events-none">
        <svg viewBox="0 0 100 100" className="w-full h-full fill-white" preserveAspectRatio="none">
          <polygon points="100,0 100,100 0,100 50,0" />
        </svg>
      </div>
    </div>
  );
};

// Static Template: Social Media Post (1080x1080)
export const SocialMediaTemplate = () => {
  return (
    <div className="w-[1080px] h-[1080px] bg-[hsl(var(--background))] relative overflow-hidden flex flex-col shrink-0 border border-border shadow-md">
      {/* Top Header */}
      <div className="px-16 py-12 flex justify-between items-center relative z-10">
        <img 
          src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/b5d2851c410108251f324d5f70203be7.webp" 
          alt="Logo" 
          className="h-24 w-auto"
        />
        <div className="text-right">
          <p className="text-[hsl(var(--primary))] font-bold text-2xl font-serif">PT. Nur Wisata Haramain</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-24 relative z-10">
        <h2 className="text-[80px] font-bold font-serif text-[hsl(var(--primary))] leading-tight mb-8">
          Kenyamanan Ibadah Anda Adalah <span className="text-[hsl(var(--secondary))] italic">Prioritas Kami</span>
        </h2>
        <p className="text-3xl text-[hsl(var(--muted-foreground))] font-medium leading-relaxed max-w-[800px] mb-12">
          Pendaftaran Umrah Reguler & Premium Musim 1446 H Telah Dibuka. Kuota Terbatas!
        </p>
        <div className="bg-[hsl(var(--primary))] text-white text-3xl font-bold px-12 py-6 rounded-full shadow-xl border-4 border-[hsl(var(--secondary))]">
          Hubungi: 0811-2233-4455
        </div>
      </div>

      {/* Graphic Elements */}
      <div className="absolute bottom-0 left-0 w-full h-[300px] bg-[hsl(var(--primary))] clip-path-slant z-0"></div>
      <div className="absolute -bottom-20 -right-20 w-[600px] h-[600px] border-[40px] border-[hsl(var(--secondary))]/20 rounded-full z-0 pointer-events-none"></div>
    </div>
  );
};

// Static Template: Email Header (600x200)
export const EmailHeaderTemplate = () => {
  return (
    <div className="w-[600px] h-[200px] bg-[hsl(var(--primary))] relative flex items-center justify-center shrink-0 border border-border">
      <div className="absolute inset-0 opacity-10" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l20 20-20 20L0 20z' fill='%23D4AF37' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")` }}>
      </div>
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="bg-white p-2 rounded-lg mb-3">
          <img 
            src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/b5d2851c410108251f324d5f70203be7.webp" 
            alt="Logo" 
            className="h-12 w-auto"
          />
        </div>
        <h1 className="text-2xl font-serif text-[hsl(var(--secondary))] font-bold tracking-wide">PT. NUR WISATA HARAMAIN</h1>
        <p className="text-sm text-white/80 tracking-widest mt-1">LAYANAN HAJI & UMRAH</p>
      </div>
    </div>
  );
};