import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, FileText, CheckCircle, Truck, Clock, ShieldCheck, CreditCard, Stethoscope } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const JamaahDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [jamaah, setJamaah] = useState(null);
  const [dokumen, setDokumen] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJamaahData = async () => {
      try {
        if (!currentUser?.jamaah_id) {
          throw new Error("ID Jamaah tidak ditemukan");
        }
        const data = await pb.collection('nwh_jamaah').getOne(currentUser.jamaah_id, {
          expand: 'agen_id'
        });
        setJamaah(data);

        const docs = await pb.collection('nwh_jamaah_dokumen').getFullList({
          filter: `jamaah_id = "${currentUser.jamaah_id}"`,
        });
        setDokumen(docs);
      } catch (err) {
        console.error("Error fetching jamaah data:", err);
        toast.error('Gagal mengambil data profil Anda');
      } finally {
        setLoading(false);
      }
    };
    
    if (currentUser?.jamaah_id) {
      fetchJamaahData();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[hsl(var(--primary))]"></div>
      </div>
    );
  }

  if (!jamaah) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Data Jamaah Tidak Ditemukan</h2>
            <p className="text-gray-600 mb-6">Akun Anda belum tertaut dengan data keberangkatan apapun.</p>
            <button onClick={logout} className="px-6 py-2 bg-red-500 text-white rounded-lg">Logout</button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <Helmet>
        <title>Dashboard Jamaah | PT Bahana Optimal Mandiri</title>
      </Helmet>
      
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-sm border border-gray-100 flex justify-between items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#D4AF37]/20 to-transparent rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="relative z-10">
            <h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))] mb-2">
              Assalamu'alaikum, {jamaah.nama}
            </h1>
            <p className="text-gray-600">
              NUP: <span className="font-semibold text-gray-800">{jamaah.nup || 'Menunggu NUP'}</span> | 
              Paket: <span className="font-semibold text-[hsl(var(--primary))]">{jamaah.paket}</span>
            </p>
          </div>
          <div className="relative z-10 text-right">
            <button onClick={logout} className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
              Keluar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Status Pembayaran */}
          <Card className="shadow-sm border-gray-100 relative overflow-hidden group hover:border-[hsl(var(--primary))] transition-all">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {jamaah.status_pembayaran}
              </div>
              <p className="text-xs text-gray-500">
                Nilai Paket: Rp {new Intl.NumberFormat('id-ID').format(jamaah.harga_paket)}
              </p>
            </CardContent>
          </Card>

          {/* Status Dokumen */}
          <Card className="shadow-sm border-gray-100 relative overflow-hidden group hover:border-[hsl(var(--primary))] transition-all">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2">
                <FileText className="w-4 h-4" /> Dokumen Jamaah
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {jamaah.status_kesiapan}%
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full mt-2">
                <div 
                  className="bg-[hsl(var(--primary))] h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(parseInt(jamaah.status_kesiapan) || 0, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Kesiapan administrasi & persyaratan</p>
            </CardContent>
          </Card>

          {/* Status Logistik */}
          <Card className="shadow-sm border-gray-100 relative overflow-hidden group hover:border-[hsl(var(--primary))] transition-all">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2">
                <Truck className="w-4 h-4" /> Logistik Perlengkapan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-gray-900 mb-1">
                {jamaah.status_logistik || 'Menunggu'}
              </div>
              <p className="text-xs text-gray-500">
                Perlengkapan umrah & koper
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Informasi Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-1 lg:col-span-2 space-y-8">
            <Card className="shadow-sm border-gray-100">
              <CardHeader className="border-b border-gray-50 bg-gray-50/50">
                <CardTitle className="text-lg">Detail Keberangkatan</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Status Keberangkatan</p>
                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-500" />
                      {jamaah.status_jamaah}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Status Medis</p>
                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-emerald-500" />
                      {jamaah.status_kesehatan}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500 mb-1">Persetujuan Pendaftaran</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                      <div className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg border">
                        {jamaah.consent_syarat_ketentuan ? <CheckCircle className="w-4 h-4 text-green-500" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                        <span className={jamaah.consent_syarat_ketentuan ? "text-gray-900" : "text-gray-500"}>Syarat & Ketentuan</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg border">
                        {jamaah.consent_kebijakan_privasi ? <CheckCircle className="w-4 h-4 text-green-500" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                        <span className={jamaah.consent_kebijakan_privasi ? "text-gray-900" : "text-gray-500"}>Kebijakan Privasi</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg border">
                        {jamaah.consent_kebenaran_data ? <CheckCircle className="w-4 h-4 text-green-500" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                        <span className={jamaah.consent_kebenaran_data ? "text-gray-900" : "text-gray-500"}>Kebenaran Data</span>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500 mb-1">Agen Pendaftaran</p>
                    <div className="flex items-center gap-3 bg-blue-50 p-3 rounded-xl border border-blue-100">
                      <ShieldCheck className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-bold text-gray-900">{jamaah.expand?.agen_id?.nama || 'Pendaftaran Langsung'}</p>
                        {jamaah.expand?.agen_id && (
                          <p className="text-xs text-gray-600">ID Agen: {jamaah.agen_id}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="col-span-1">
            <Card className="shadow-sm border-gray-100 bg-gradient-to-br from-[hsl(var(--secondary))] to-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg text-white">Bantuan & Informasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-white/80">
                  Jika Anda memiliki pertanyaan terkait jadwal keberangkatan, pembayaran, atau kelengkapan dokumen, silakan hubungi Customer Service kami.
                </p>
                <button className="w-full py-3 bg-[hsl(var(--primary))] hover:bg-yellow-500 text-slate-900 font-bold rounded-xl transition-colors text-sm">
                  Hubungi Customer Service
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Dokumen Section */}
        <div className="mt-8">
          <Card className="shadow-sm border-gray-100">
            <CardHeader className="border-b border-gray-50 bg-gray-50/50">
              <CardTitle className="text-lg">Dokumen Anda</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {dokumen.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dokumen.map(doc => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 border rounded-xl">
                      <FileText className="w-6 h-6 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">{doc.nama_dokumen || doc.tipe_dokumen}</p>
                        <p className="text-xs text-gray-500 capitalize">{doc.status_verifikasi}</p>
                      </div>
                      {doc.file_path && (
                        <a href={`${import.meta.env.VITE_API_URL || ''}${doc.file_path}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline">
                          Lihat
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">Belum ada dokumen yang diunggah.</p>
              )}
            </CardContent>
          </Card>
        </div>

      </main>
    </div>
  );
};

export default JamaahDashboard;
