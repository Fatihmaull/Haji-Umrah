import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import AdminLayout from '@/components/AdminLayout.jsx';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { FileText, Search, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const RiwayatRekomPasporPage = () => {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const isAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'admin';
  const Wrapper = isAdmin ? AdminLayout : Layout;

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const data = await pb.collection('nwh_rekomendasi_paspor').getFullList({
        sort: '-created',
        expand: 'jamaah_id,agen_id'
      });
      setRecords(data);
    } catch (err) {
      console.error("Error fetching records:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = records.filter(r => 
    r.nama_lengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.kantor_imigrasi?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Wrapper>
      <Helmet>
        <title>Riwayat Rekomendasi Paspor - Bahana Tour</title>
      </Helmet>

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[hsl(var(--primary))]/20 to-transparent rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Riwayat Rekomendasi Paspor</h1>
            <p className="text-gray-600">
              {isAdmin 
                ? 'Seluruh riwayat pengajuan surat rekomendasi paspor dari semua jamaah.' 
                : 'Riwayat pengajuan surat rekomendasi paspor dari jamaah Anda.'}
            </p>
          </div>
        </div>

        <Card className="border-gray-100 shadow-sm">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <FileText className="w-5 h-5 text-[hsl(var(--primary))]" />
              Daftar Pengajuan
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Cari nama atau kantor imigrasi..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 whitespace-nowrap">Jamaah</th>
                    <th className="px-6 py-4 whitespace-nowrap">Kantor Imigrasi</th>
                    <th className="px-6 py-4 whitespace-nowrap">Tanggal Pengajuan</th>
                    {isAdmin && <th className="px-6 py-4 whitespace-nowrap">Agen</th>}
                    <th className="px-6 py-4 whitespace-nowrap text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={isAdmin ? 5 : 4} className="px-6 py-12 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--primary))] mx-auto"></div>
                      </td>
                    </tr>
                  ) : filteredRecords.length > 0 ? (
                    filteredRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900">{record.nama_lengkap}</div>
                          <div className="text-xs text-gray-500 mt-1">{record.tempat_lahir}, {record.tanggal_lahir}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-900">{record.kantor_imigrasi}</div>
                          <div className="text-xs text-gray-500 mt-1 max-w-[200px] truncate" title={record.alamat}>{record.alamat}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {new Date(record.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        {isAdmin && (
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {record.expand?.agen_id ? (
                              <span className="font-medium text-gray-900">{record.expand.agen_id.nama}</span>
                            ) : (
                              <span className="text-gray-400 italic">Mandiri</span>
                            )}
                          </td>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold border border-green-200">
                            <CheckIcon className="w-3.5 h-3.5" />
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={isAdmin ? 5 : 4} className="px-6 py-12 text-center text-gray-500">
                        Tidak ada riwayat pengajuan paspor.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Wrapper>
  );
};

const CheckIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default RiwayatRekomPasporPage;
