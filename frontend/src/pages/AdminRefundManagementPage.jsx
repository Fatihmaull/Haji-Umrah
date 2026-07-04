import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';
import { Clock, CheckCircle2, XCircle, AlertTriangle, AlertCircle, FileText } from 'lucide-react';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const AdminRefundManagementPage = () => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [notes, setNotes] = useState({});

  const fetchRefunds = async () => {
    setLoading(true);
    try {
      const token = pb.authStore.token;
      const res = await fetch('/api/refund/list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.ok ? await res.json() : { items: [] };
      setRefunds(data.items || []);
    } catch (e) {
      console.error(e);
      toast.error('Gagal mengambil data refund');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const handleProcess = async (id, status) => {
    const note = notes[id] || '';
    try {
      const token = pb.authStore.token;
      const res = await fetch(`/api/refund/${id}/process`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, catatan: note })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Gagal memproses refund');

      toast.success(result.message || `Refund berhasil di-${status.toLowerCase()}`);
      // Clear notes for this id
      setNotes(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      fetchRefunds();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Gagal memproses refund');
    }
  };

  const filteredRefunds = refunds.filter(r => {
    const matchSearch = (r.nama_jamaah || '').toLowerCase().includes(search.toLowerCase()) || 
                        (r.nama_agen || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'Semua' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const getSlaIndicator = (slaDateStr, status) => {
    if (!slaDateStr) return null;
    if (['Disetujui', 'Ditolak', 'Ditolak Otomatis', 'Selesai'].includes(status)) return null;

    const deadline = new Date(slaDateStr);
    const today = new Date();
    const isOverdue = deadline < today;

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded animate-pulse">
          <AlertCircle className="w-3.5 h-3.5" /> SLA Overdue!
        </span>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <Helmet><title>Manajemen Refund - Admin Portal</title></Helmet>

      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Manajemen Pengajuan Refund</h1>
        <p className="text-gray-600">Proses pembatalan keberangkatan jamaah, kalkulasi pengembalian dana otomatis, dan tinjauan anti-fraud.</p>
      </div>

      <div className="admin-card p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Input 
              placeholder="Cari jamaah atau agen..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="pl-4"
            />
          </div>
          <select 
            value={filterStatus} 
            onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 cursor-pointer bg-white"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu Review">Menunggu Review</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
            <option value="Ditolak Otomatis">Ditolak Otomatis</option>
          </select>
        </div>

        <div className="overflow-x-auto border border-gray-200 rounded-xl">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Pengajuan</TableHead>
                <TableHead>Jamaah & Agen</TableHead>
                <TableHead>Kalkulasi Dana</TableHead>
                <TableHead>Keamanan & Fraud Tinjauan</TableHead>
                <TableHead>SLA / Tenggat Waktu</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi & Keputusan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filteredRefunds.length > 0 ? (
                filteredRefunds.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="text-xs font-semibold text-gray-500">
                        {new Date(r.tanggal_request || r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1 max-w-[120px] truncate" title={r.alasan}>
                        Alasan: {r.alasan}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-gray-900">{r.nama_jamaah}</div>
                      <div className="text-xs text-gray-500">Agen: {r.nama_agen || 'Tidak Diketahui'}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono font-bold text-gray-800">{formatRp(r.jumlah)}</div>
                      <div className="text-[10px] text-gray-500">Dari {formatRp(r.total_terbayar)} ({r.persentase_refund}%)</div>
                      <div className="text-[9px] text-gray-400 max-w-[150px] leading-tight mt-0.5">{r.alasan_potongan}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex items-center gap-1 w-max px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          r.fraud_check_passed === 1 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {r.fraud_check_passed === 1 ? 'Lolos (Nama Rekening Cocok)' : 'Ketidakcocokan Nama'}
                        </span>
                        <div className="text-[9px] text-gray-400 max-w-[160px] leading-tight">
                          Tujuan: {r.nama_bank_tujuan} {r.no_rekening_tujuan} a.n {r.nama_rekening_tujuan}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-gray-700 font-medium">
                          {r.sla_deadline ? new Date(r.sla_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                        </span>
                        {getSlaIndicator(r.sla_deadline, r.status)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        ['Disetujui', 'Selesai'].includes(r.status) ? 'bg-green-100 text-green-700' :
                        ['Ditolak', 'Ditolak Otomatis'].includes(r.status) ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {r.status || 'Pending'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {['pending', 'pending', 'menunggu review'].includes((r.status || '').toLowerCase()) ? (
                        <div className="flex flex-col gap-2 items-end">
                          <input 
                            placeholder="Catatan persetujuan/penolakan..." 
                            value={notes[r.id] || ''} 
                            onChange={e => setNotes({...notes, [r.id]: e.target.value})}
                            className="border border-gray-300 rounded px-2.5 py-1 text-xs w-44 bg-white"
                          />
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" onClick={() => handleProcess(r.id, 'Ditolak')}>Tolak</Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleProcess(r.id, 'Disetujui')}>Approve</Button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Diproses: {r.tanggal_diproses || '-'}</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={7} className="text-center py-8">Tidak ada pengajuan refund.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminRefundManagementPage;
