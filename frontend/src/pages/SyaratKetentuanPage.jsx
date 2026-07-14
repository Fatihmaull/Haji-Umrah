import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Footer from '@/components/Footer.jsx';
import Header from '@/components/Header.jsx';
import { FileText, Download } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';

const SyaratKetentuanPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const records = await pb.collection('nwh_master_dokumen').getFullList({
          sort: 'nama_dokumen',
          filter: 'is_active = true', // Optional: jika ada flag is_active
        });
        setDocuments(records);
      } catch (error) {
        console.error('Failed to fetch documents', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Helmet>
        <title>Syarat & Ketentuan - PT Bahana Optimal Mandiri</title>
      </Helmet>
      
      <Header />
      
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 pt-32">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 p-8 sm:p-12">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-4 font-serif">Syarat & Ketentuan</h1>
            <p className="text-gray-600">Penting untuk membaca dan memahami syarat dan ketentuan layanan kami sebelum mendaftar.</p>
          </div>
          
          <div className="prose prose-blue max-w-none mb-12">
            <h3>1. Pendaftaran</h3>
            <p>Pendaftaran umrah dapat dilakukan melalui agen resmi atau secara langsung. Calon jamaah wajib memberikan data yang valid dan dapat dipertanggungjawabkan.</p>
            
            <h3>2. Pembayaran</h3>
            <p>Pembayaran hanya dilakukan melalui rekening resmi perusahaan. Kami tidak bertanggung jawab atas pembayaran di luar rekening resmi.</p>
            
            <h3>3. Pembatalan</h3>
            <p>Kebijakan pembatalan mengacu pada peraturan yang berlaku dan perjanjian tertulis saat pendaftaran. Dana yang dikembalikan (jika ada) akan disesuaikan dengan ketentuan.</p>
            
            <h3>4. Perubahan Jadwal</h3>
            <p>Jadwal keberangkatan dapat berubah sewaktu-waktu karena alasan operasional maskapai atau kondisi di negara tujuan (force majeure).</p>
          </div>

          <div className="border-t border-gray-200 pt-8 mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Unduh Dokumen Terkait</h2>
            
            {loading ? (
              <p className="text-center text-gray-500 py-8">Memuat dokumen...</p>
            ) : documents.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-[hsl(var(--primary))] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-[hsl(var(--primary))]">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{doc.nama_dokumen}</p>
                      </div>
                    </div>
                    {doc.file_url ? (
                      <a 
                        href={`${import.meta.env.VITE_API_URL || ''}${doc.file_url}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 text-gray-500 hover:text-[hsl(var(--primary))] bg-white rounded-lg border shadow-sm transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8 bg-gray-50 rounded-xl border border-dashed">Belum ada dokumen yang tersedia saat ini.</p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SyaratKetentuanPage;
