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

  // Status refund datang dalam DUA kosakata: alur aplikasi nyata menulis Title
  // Case Indonesia ('Menunggu Review'/'Disetujui'/'Ditolak'), sedangkan sebagian
  // data (mis. seed demo) memakai lowercase Inggris ('pending'/'approved'/
  // 'rejected'). Tanpa normalisasi, badge tampil mentah "pending"/"approved",
  // warnanya salah, dan filter dropdown tidak cocok. Helper ini memetakan
  // keduanya ke satu bentuk kanonik.
  const refundStatusInfo = (raw) => {
    const s = (raw || '').toLowerCase();
    if (['disetujui', 'approved', 'selesai'].includes(s)) return { label: s === 'selesai' ? 'Selesai' : 'Disetujui', kind: 'approved' };
    if (['ditolak', 'rejected', 'ditolak otomatis'].includes(s)) return { label: s === 'ditolak otomatis' ? 'Ditolak Otomatis' : 'Ditolak', kind: 'rejected' };
    return { label: 'Menunggu Review', kind: 'pending' };
  };

  const filteredRefunds = refunds.filter(r => {
    const matchSearch = (r.nama_jamaah || '').toLowerCase().includes(search.toLowerCase()) ||
                        (r.nama_agen || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'Semua' || refundStatusInfo(r.status).label === filterStatus;
    return matchSearch && matchStatus;
  });

  const getSlaIndicator = (slaDateStr, status) => {
    if (!slaDateStr) return null;
    // SLA hanya relevan untuk yang masih menunggu diproses.
    if (refundStatusInfo(status).kind !== 'pending') return null;

    const deadline = new Date(slaDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full animate-pulse w-max">
          <AlertCircle className="w-3.5 h-3.5" /> Overdue {Math.abs(diffDays)} Hari!
        </span>
      );
    } else if (diffDays === 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full w-max">
          <Clock className="w-3.5 h-3.5" /> Hari ini! (Tenggat)
        </span>
      );
    } else if (diffDays <= 3) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full w-max">
          <Clock className="w-3.5 h-3.5" /> {diffDays} Hari Lagi (Kritis)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full w-max">
        <Clock className="w-3.5 h-3.5" /> {diffDays} Hari Lagi
      </span>
    );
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
                    <TableCell className="min-w-[200px]">
                      <div className="space-y-1.5 py-1 text-xs">
                        <div className="flex justify-between items-center text-gray-500 border-b border-gray-100 pb-1">
                          <span>Total Bayar:</span>
                          <span className="font-semibold text-gray-700">{formatRp(r.total_terbayar)}</span>
                        </div>
                        <div className="flex justify-between items-center text-gray-500">
                          <span>Persentase:</span>
                          <span className="font-semibold text-gray-700">{r.persentase_refund}%</span>
                        </div>
                        <div className="flex justify-between items-center text-red-600">
                          <span>Potongan:</span>
                          <span className="font-semibold">-{formatRp((r.total_terbayar || 0) - (r.jumlah || 0))}</span>
                        </div>
                        {r.alasan_potongan && (
                          <div className="text-[9px] text-gray-400 bg-gray-50 p-1.5 rounded leading-tight">
                            Ket: {r.alasan_potongan}
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-1.5 border-t border-dashed border-gray-200 font-bold text-green-700 text-sm">
                          <span>Diterima Jamaah:</span>
                          <span>{formatRp(r.jumlah)}</span>
                        </div>
                      </div>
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
                      <div className="flex flex-col gap-1.5 py-1">
                        <div className="text-xs font-semibold text-gray-900 flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold mb-0.5">Tenggat Waktu:</span>
                          <span>{r.sla_deadline ? new Date(r.sla_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</span>
                        </div>
                        {getSlaIndicator(r.sla_deadline, r.status)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        refundStatusInfo(r.status).kind === 'approved' ? 'bg-green-100 text-green-700' :
                        refundStatusInfo(r.status).kind === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {refundStatusInfo(r.status).label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {refundStatusInfo(r.status).kind === 'pending' ? (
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
