import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ShieldCheck, Target, Award, Users, Star, HeartHandshake, CheckCircle2, ArrowRight } from 'lucide-react';
import PublicLayout from '@/components/PublicLayout.jsx';

const TentangKamiPage = () => {
  return (
    <PublicLayout>
      <Helmet>
        <title>Tentang Kami - PT Bahana Optimal Mandiri</title>
        <meta name="description" content="Profil perusahaan PT Bahana Optimal Mandiri, penyelenggara ibadah Umrah dan Haji resmi Kemenag." />
      </Helmet>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 lg:pt-48 lg:pb-32 bg-[hsl(var(--primary))] text-white overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1565552645632-d725f8bfc19a')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-[hsl(var(--secondary))]/10 text-[hsl(var(--secondary))] text-sm font-semibold tracking-wider uppercase mb-6 border border-[hsl(var(--secondary))]/20">
            Profil Perusahaan
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 text-[hsl(var(--secondary))]">
            PT Bahana Optimal Mandiri
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Menjadi pendamping perjalanan ibadah Anda yang terpercaya, menghadirkan pelayanan sepenuh hati untuk mencapai ibadah mabrur.
          </p>
        </div>
      </section>

      {/* Company Profile & License (2-column layout) */}
      <section className="py-20 bg-[hsl(var(--background))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-[hsl(var(--primary))] mb-6">Dedikasi untuk Perjalanan Suci Anda</h2>
              <div className="space-y-4 text-[hsl(var(--muted-foreground))] text-lg leading-relaxed">
                <p>
                  Berdiri dengan landasan niat tulus untuk memfasilitasi umat Muslim di Indonesia, PT Bahana Optimal Mandiri hadir sebagai biro perjalanan ibadah Umrah dan Haji Khusus yang mengedepankan kualitas pelayanan dan keamanan jamaah.
                </p>
                <p>
                  Kami memahami bahwa perjalanan ke Baitullah adalah dambaan setiap Muslim. Oleh karena itu, kami menyusun setiap program dengan teliti, memastikan aspek ibadah sesuai sunnah dan kenyamanan perjalanan terjaga sejak keberangkatan hingga kepulangan.
                </p>
              </div>
            </div>
            
            {/* License Spotlight */}
            <div className="relative">
              <div className="absolute -inset-4 bg-[hsl(var(--secondary))]/10 rounded-3xl transform rotate-3"></div>
              <div className="relative bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-8 lg:p-10 shadow-xl text-center">
                <div className="w-20 h-20 bg-[hsl(var(--secondary))]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-10 h-10 text-[hsl(var(--secondary))]" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-[hsl(var(--primary))] mb-2">Izin Resmi Kemenag</h3>
                <p className="text-xl font-semibold text-[hsl(var(--secondary))] mb-6">U.22 Tahun 2022</p>
                <p className="text-[hsl(var(--muted-foreground))]">
                  Legalitas terjamin dan terdaftar resmi di Kementerian Agama Republik Indonesia sebagai Penyelenggara Perjalanan Ibadah Umrah (PPIU).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi (Bento Grid Style) */}
      <section className="py-20 bg-[hsl(var(--accent))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 bg-[hsl(var(--primary))] text-white p-10 rounded-3xl shadow-lg flex flex-col justify-center">
              <Target className="w-12 h-12 text-[hsl(var(--secondary))] mb-6" />
              <h3 className="text-3xl font-serif text-[hsl(var(--secondary))] mb-4">Visi Kami</h3>
              <p className="text-white/80 leading-relaxed text-lg">
                Menjadi biro perjalanan Haji dan Umrah pilihan utama umat Muslim Indonesia yang amanah, profesional, dan memberikan manfaat luas bagi masyarakat.
              </p>
            </div>
            <div className="md:col-span-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] p-10 rounded-3xl shadow-lg">
              <Award className="w-12 h-12 text-[hsl(var(--primary))] mb-6" />
              <h3 className="text-3xl font-serif text-[hsl(var(--primary))] mb-6">Misi Perusahaan</h3>
              <ul className="space-y-6">
                {[
                  "Memberikan pelayanan perjalanan ibadah yang aman, nyaman, dan sesuai sunnah.",
                  "Mengedepankan kejujuran dan transparansi dalam setiap transaksi dan penyampaian informasi program.",
                  "Membangun kemitraan dan jaringan agen yang solid, saling menguntungkan, dan berkah.",
                  "Meningkatkan kualitas sumber daya manusia pengelola untuk memberikan pendampingan maksimal kepada jamaah."
                ].map((misi, idx) => (
                  <li key={idx} className="flex items-start gap-4">
                    <span className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-[hsl(var(--secondary))]/20 text-[hsl(var(--secondary)-foreground)] font-bold text-sm">
                      {idx + 1}
                    </span>
                    <p className="text-[hsl(var(--foreground))] text-lg pt-0.5">{misi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-brands Section */}
      <section className="py-20 bg-[hsl(var(--background))] border-y border-[hsl(var(--border))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-serif text-[hsl(var(--primary))] mb-6">Layanan Kami</h2>
            <p className="text-[hsl(var(--muted-foreground))] text-lg">
              PT Bahana Optimal Mandiri menaungi dua entitas layanan yang dirancang khusus untuk memenuhi berbagai kebutuhan dan segmen jamaah.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Badar */}
            <div className="flex flex-col h-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-3xl p-8 lg:p-12 hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-[hsl(var(--primary))] rounded-2xl flex items-center justify-center mb-8">
                <Star className="w-8 h-8 text-[hsl(var(--secondary))]" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[hsl(var(--primary))] mb-4">Badar Haji & Umrah</h3>
              <p className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-8 flex-1">
                Layanan kelas premium (VIP) yang dirancang untuk kenyamanan maksimal. Menggunakan akomodasi hotel bintang 5 di Ring 1 (sangat dekat dengan pelataran masjid), maskapai penerbangan langsung (direct flight), serta fasilitas eksklusif lainnya untuk menjamin ketenangan ibadah Anda.
              </p>
              <ul className="space-y-3 mb-8">
                {['Hotel Bintang 5 Ring 1', 'Penerbangan Direct', 'Fasilitas VIP & Private Bus'].map((feat, i) => (
                  <li key={i} className="flex items-center text-sm font-medium text-[hsl(var(--foreground))]">
                    <CheckCircle2 className="w-5 h-5 text-[hsl(var(--secondary))] mr-3" /> {feat}
                  </li>
                ))}
              </ul>
            </div>

            {/* NWH */}
            <div className="flex flex-col h-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-3xl p-8 lg:p-12 hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-[hsl(var(--secondary))] rounded-2xl flex items-center justify-center mb-8">
                <Users className="w-8 h-8 text-[hsl(var(--primary))]" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[hsl(var(--primary))] mb-4">Nur Wisata Haramain</h3>
              <p className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-8 flex-1">
                Layanan paket umrah yang lebih terjangkau namun tetap mempertahankan kualitas pelayanan prima. Sangat cocok untuk keberangkatan rombongan keluarga, majelis taklim, atau korporasi yang mengutamakan kebersamaan dan kekhusyukan ibadah dengan biaya yang rasional.
              </p>
              <ul className="space-y-3 mb-8">
                {['Harga Rasional & Terjangkau', 'Pendampingan Profesional', 'Cocok untuk Rombongan'].map((feat, i) => (
                  <li key={i} className="flex items-center text-sm font-medium text-[hsl(var(--foreground))]">
                    <CheckCircle2 className="w-5 h-5 text-[hsl(var(--primary))] mr-3" /> {feat}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Team & Commitment */}
      <section className="py-20 bg-[hsl(var(--accent))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2">
              <img 
                src="https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=2070&auto=format&fit=crop" 
                alt="Tim Profesional Melayani Jamaah" 
                className="w-full h-auto rounded-3xl shadow-lg object-cover aspect-[4/3]"
              />
            </div>
            <div className="lg:w-1/2 space-y-6">
              <div className="inline-flex items-center justify-center p-3 bg-white rounded-xl shadow-sm mb-2">
                <HeartHandshake className="w-8 h-8 text-[hsl(var(--secondary))]" />
              </div>
              <h2 className="text-3xl md:text-4xl font-serif text-[hsl(var(--primary))]">Pengalaman & Komitmen Pelayanan</h2>
              <p className="text-[hsl(var(--muted-foreground))] text-lg leading-relaxed">
                Di balik layar penyelenggaraan ibadah kami, terdapat tim manajemen dan muthawwif berpengalaman yang berdedikasi penuh. Kami menyeleksi ketat para pembimbing ibadah untuk memastikan jamaah mendapatkan bimbingan yang shahih dan penuh kesabaran.
              </p>
              <p className="text-[hsl(var(--muted-foreground))] text-lg leading-relaxed">
                Komitmen kami adalah menjadikan Anda bukan sekadar pelanggan, melainkan tamu Allah yang istimewa yang harus kami layani dengan standar keunggulan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-[hsl(var(--primary))] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-[hsl(var(--secondary))] mb-6">Siap Merencanakan Ibadah Anda?</h2>
          <p className="text-xl text-white/80 mb-10 leading-relaxed">
            Tim konsultan kami siap membantu Anda memilih paket yang tepat dan mendiskusikan rencana keberangkatan Anda.
          </p>
          <Link to="/hubungi-kami" className="bom-btn-secondary text-lg px-8 py-4 group inline-flex">
            Hubungi Konsultan Kami
            <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};

export default TentangKamiPage;