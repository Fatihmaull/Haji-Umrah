import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import PublicLayout from '@/components/PublicLayout.jsx';
import { Search } from 'lucide-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

const FAQPage = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const faqs = [
    // UMUM
    { category: 'Umum', q: 'Apakah PT Bahana Optimal Mandiri memiliki izin resmi?', a: 'Ya, PT Bahana Optimal Mandiri merupakan penyelenggara perjalanan ibadah Umrah dan Haji Khusus yang terdaftar dan berizin resmi dari Kementerian Agama RI dengan Nomor SK U.22 Tahun 2022.' },
    { category: 'Umum', q: 'Di mana lokasi kantor pusat BOM?', a: 'Kantor pusat kami berlokasi di Jl. H. Djairy, RT.4/RW.2, Rw. Buaya, Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11740.' },
    { category: 'Umum', q: 'Apa perbedaan brand Badar dan NWH?', a: 'Badar Haji & Umrah berfokus pada layanan premium/VIP dengan akomodasi hotel bintang 5 di ring 1 dan fasilitas eksklusif. Sedangkan Nur Wisata Haramain (NWH) menawarkan paket standar yang lebih terjangkau namun tetap mengutamakan kualitas pelayanan dan bimbingan ibadah.' },
    { category: 'Umum', q: 'Bagaimana cara mendaftar umrah?', a: 'Anda dapat mendaftar langsung di kantor kami, melalui agen resmi kami di seluruh Indonesia, atau menghubungi nomor WhatsApp konsultan kami di 0813-9612-3988.' },
    
    // PAKET
    { category: 'Paket', q: 'Berapa lama durasi perjalanan umrah?', a: 'Durasi standar paket umrah kami bervariasi antara 9 hingga 12 hari perjalanan, bergantung pada jenis paket yang Anda pilih.' },
    { category: 'Paket', q: 'Apakah harga paket sudah termasuk tiket pesawat?', a: 'Ya, seluruh harga paket kami sudah mencakup tiket pesawat kelas ekonomi PP, akomodasi hotel, visa, makan 3x sehari, transportasi bus full AC selama di Arab Saudi, dan muthawwif.' },
    { category: 'Paket', q: 'Apakah fasilitas perlengkapan umrah diberikan?', a: 'Ya, setiap jamaah akan mendapatkan perlengkapan seperti koper, tas kabin, tas paspor, seragam, kain ihram/mukena, dan buku panduan doa.' },
    { category: 'Paket', q: 'Bolehkah lansia atau anak-anak ikut mendaftar?', a: 'Tentu boleh. Kami menyarankan pendamping dari pihak keluarga untuk jamaah lansia/berkebutuhan khusus. Untuk anak-anak, dikenakan tarif khusus sesuai ketentuan maskapai dan hotel.' },
    
    // PEMBAYARAN
    { category: 'Pembayaran', q: 'Bagaimana sistem pembayaran paket umrah?', a: 'Pembayaran dapat dilakukan melalui transfer ke rekening resmi perusahaan. Dimulai dengan pembayaran DP (Down Payment) untuk booking seat, lalu pelunasan dilakukan maksimal 45 hari sebelum keberangkatan.' },
    { category: 'Pembayaran', q: 'Berapa minimal DP untuk mendaftar?', a: 'Minimal DP (Booking Seat) umumnya adalah Rp 5.000.000 per jamaah, namun nominal dapat berbeda untuk program promo atau Haji Khusus.' },
    { category: 'Pembayaran', q: 'Apakah bisa dibatalkan dan uang kembali (Refund)?', a: 'Pembatalan dapat dilakukan sesuai syarat dan ketentuan perusahaan. Pengembalian dana akan dipotong biaya administrasi dan biaya komponen yang sudah terbayarkan (seperti tiket atau visa yang sudah issued).' },
    { category: 'Pembayaran', q: 'Apakah tersedia fasilitas cicilan?', a: 'Ya, kami bekerja sama dengan lembaga pembiayaan syariah untuk memfasilitasi jamaah yang ingin berangkat umrah dengan sistem cicilan sesuai prinsip syariah.' },
    
    // DOKUMEN
    { category: 'Dokumen', q: 'Apa saja dokumen syarat pendaftaran?', a: 'Persyaratan dokumen meliputi: Paspor asli (minimal masa berlaku 8 bulan dari tanggal keberangkatan), Fotokopi KTP, Fotokopi Kartu Keluarga, Fotokopi Buku Nikah (suami istri), dan pas foto berwarna (background putih).' },
    { category: 'Dokumen', q: 'Apakah perlu suntik meningitis?', a: 'Berdasarkan regulasi terbaru, suntik meningitis kembali diwajibkan untuk seluruh jamaah umrah dari Indonesia. Jamaah wajib memiliki buku kuning sebagai buktinya.' },
    { category: 'Dokumen', q: 'Bagaimana jika belum memiliki paspor?', a: 'Bagi jamaah yang belum memiliki paspor, kami akan menerbitkan Surat Rekomendasi Pembuatan Paspor yang ditujukan kepada Kantor Imigrasi setelah jamaah membayarkan DP.' },
    { category: 'Dokumen', q: 'Kapan dokumen paling lambat diserahkan?', a: 'Seluruh dokumen persyaratan fisik wajib diserahkan paling lambat 45 hari sebelum tanggal keberangkatan agar proses visa dapat berjalan lancar.' },
    
    // KEMITRAAN AGEN
    { category: 'Kemitraan Agen', q: 'Bagaimana cara menjadi agen resmi?', a: 'Anda cukup mengisi formulir di halaman Kemitraan Agen, melengkapi dokumen persyaratan (KTP, Data Rekening), dan menyetujui syarat kemitraan.' },
    { category: 'Kemitraan Agen', q: 'Berapa komisi yang didapat oleh agen?', a: 'Sistem komisi kami menggunakan metode Tiering berdasarkan akumulasi omzet penjualan. Komisi berkisar antara 2.0% hingga 3.0% dari nilai paket.' },
    { category: 'Kemitraan Agen', q: 'Kapan komisi agen dicairkan?', a: 'Pencairan komisi agen dilakukan secara rutin pada tanggal 20 setiap bulannya, berdasarkan akumulasi penjualan yang sudah lunas/berangkat pada periode bulan berjalan.' },
    { category: 'Kemitraan Agen', q: 'Apakah agen diberikan fasilitas marketing?', a: 'Ya, setiap agen resmi yang terdaftar akan mendapatkan akses ke Dashboard Agen, materi promosi digital (flyer, video, brosur), serta bimbingan strategi penjualan.' },
  ];

  const categories = ['Semua', 'Umum', 'Paket', 'Pembayaran', 'Dokumen', 'Kemitraan Agen'];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.q.toLowerCase().includes(search.toLowerCase()) || faq.a.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'Semua' || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <PublicLayout>
      <Helmet>
        <title>FAQ - Pertanyaan Umum PT Bahana Optimal Mandiri</title>
      </Helmet>

      {/* Hero */}
      <section className="bg-[hsl(var(--primary))] text-white pt-40 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[hsl(var(--secondary))] mb-6">Pertanyaan Umum (FAQ)</h1>
          <p className="text-lg text-white/90">Temukan jawaban untuk pertanyaan yang sering diajukan mengenai layanan ibadah dan kemitraan kami.</p>
        </div>
      </section>

      <section className="py-16 bg-[hsl(var(--background))] min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Search & Tabs */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-[hsl(var(--border))] mb-10">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--muted-foreground))]" />
              <input 
                type="text"
                placeholder="Ketik kata kunci pertanyaan Anda..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] border-none focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none font-medium text-lg"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeCategory === cat ? 'bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]' : 'bg-white border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion List */}
          <div className="bg-white rounded-3xl shadow-sm border border-[hsl(var(--border))] p-6 md:p-10">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-[hsl(var(--muted-foreground))] text-lg">Tidak ada pertanyaan yang sesuai dengan pencarian Anda.</p>
              </div>
            ) : (
              <Accordion type="single" collapsible className="w-full space-y-4">
                {filteredFaqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`} className="border border-[hsl(var(--border))] rounded-2xl px-6 py-2 hover:border-[hsl(var(--primary))]/50 data-[state=open]:border-[hsl(var(--primary))] transition-colors">
                    <AccordionTrigger className="text-left font-serif font-bold text-lg text-[hsl(var(--secondary))] hover:no-underline hover:text-[hsl(var(--primary))]">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-base text-[hsl(var(--foreground))] leading-relaxed pt-2 pb-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] px-3 py-1 rounded-full">
                          {faq.category}
                        </span>
                      </div>
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>

        </div>
      </section>
    </PublicLayout>
  );
};

export default FAQPage;