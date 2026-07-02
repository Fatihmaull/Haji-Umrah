import React from 'react';
import { WebBannerTemplate, SocialMediaTemplate, EmailHeaderTemplate } from '@/components/MarketingTemplates.jsx';

const MarketingAssetsPage = () => {
  return (
    <div className="space-y-12 pb-20">
      <div>
        <h1 className="text-3xl font-bold font-serif mb-2">Aset Marketing & Branding</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Template siap pakai untuk kebutuhan promosi PT. Nur Wisata Haramain.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-serif border-b pb-2">1. Email Header (600x200)</h2>
        <div className="bg-[hsl(var(--accent))]/10 p-8 rounded-2xl border border-[hsl(var(--border))] overflow-auto">
          <div className="mx-auto shadow-lg w-fit origin-top-left scale-[0.8] md:scale-100 transition-transform">
            <EmailHeaderTemplate />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-serif border-b pb-2">2. Web Banner (1200x400)</h2>
        <div className="bg-[hsl(var(--accent))]/10 p-8 rounded-2xl border border-[hsl(var(--border))] overflow-auto">
          <div className="shadow-xl w-fit origin-top-left scale-[0.5] md:scale-[0.8] xl:scale-100 transition-transform">
            <WebBannerTemplate />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-serif border-b pb-2">3. Social Media Feed (1080x1080)</h2>
        <div className="bg-[hsl(var(--accent))]/10 p-8 rounded-2xl border border-[hsl(var(--border))] overflow-auto">
          <div className="shadow-2xl w-fit origin-top-left scale-[0.3] sm:scale-[0.5] md:scale-[0.7] transition-transform">
            <SocialMediaTemplate />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketingAssetsPage;