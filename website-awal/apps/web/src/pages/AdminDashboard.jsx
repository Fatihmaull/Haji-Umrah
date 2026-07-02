import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import BahanaAssistant from '@/components/BahanaAssistant.jsx';
import { Users, UserCog, Target, Activity, FileCheck, CheckCircle, Clock, XCircle, Settings } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pending: 0, approved: 0, rejected: 0, totalJamaah: 0
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedItem, setSelectedItem] = useState(null);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [agents, jamaahs, prospeks, healths, docs] = await Promise.all([
        pb.collection('nwh_agents').getFullList({ $autoCancel: false }),
        pb.collection('nwh_jamaah').getFullList({ $autoCancel: false }),
        pb.collection('prospek_akad').getFullList({ $autoCancel: false }),
        pb.collection('nwh_jamaah_kesehatan').getList(1, 10, { sort: '-created', expand: 'jamaah_id', $autoCancel: false }),
        pb.collection('nwh_jamaah_dokumen').getList(1, 10, { sort: '-created', expand: 'jamaah_id', $autoCancel: false })
      ]);

      // Calculate simple stats across collections
      const pendingAgents = agents.filter(a => a.approval_status === 'Pending').length;
      const approvedAgents = agents.filter(a => a.approval_status === 'Approved').length;
      const rejectedAgents = agents.filter(a => a.approval_status === 'Rejected').length;

      setStats({
        pending: pendingAgents,
        approved: approvedAgents,
        rejected: rejectedAgents,
        totalJamaah: jamaahs.length
      });

      // Compile unified recent activity log for the table
      let act = [];
      agents.filter(a => a.approval_status === 'Pending').forEach(a => {
        act.push({ id: `a_${a.id}`, recordId: a.id, type: 'Agen', action: 'Registrasi Baru', name: a.nama, date: a.created, status: 'Pending', collection: 'nwh_agents' });
      });
      healths.items.filter(h => h.status_review === 'pending').forEach(h => {
        act.push({ id: `h_${h.id}`, recordId: h.id, type: 'Kesehatan', action: 'Review Kesehatan', name: h.expand?.jamaah_id?.nama, date: h.created, status: 'Pending', collection: 'nwh_jamaah_kesehatan' });
      });
      docs.items.filter(d => d.status_verifikasi === 'uploaded' || d.status_verifikasi === 'pending').forEach(d => {
        act.push({ id: `d_${d.id}`, recordId: d.id, type: 'Dokumen', action: d.tipe_dokumen, name: d.expand?.jamaah_id?.nama, date: d.created, status: 'Pending', collection: 'nwh_jamaah_dokumen' });
      });

      act.sort((a, b) => new Date(b.date) - new Date(a.date));
      setActivities(act.slice(0, 10)); // Top 10 actionable items

    } catch (error) {
      console.error("Dashboard fetch error:", error);
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async () => {
    if (!selectedItem) return;
    try {
      let data = {};
      if (selectedItem.collection === 'nwh_agents') {
        data = { approval_status: 'Approved', status: 'Active', tanggal_approval: new Date().toISOString() };
      } else if (selectedItem.collection === 'nwh_jamaah_kesehatan') {
        data = { status_review: 'approved', tanggal_review: new Date().toISOString() };
      } else if (selectedItem.collection === 'nwh_jamaah_dokumen') {
        data = { status_verifikasi: 'approved', tanggal_verifikasi: new Date().toISOString() };
      }

      await pb.collection(selectedItem.collection).update(selectedItem.recordId, data, { $autoCancel: false });
      toast.success(`${selectedItem.type} berhasil di-approve`);
      setIsApproveOpen(false);
      setSelectedItem(null);
      fetchDashboardData();
    } catch (err) {
      toast.error('Gagal menyetujui item');
    }
  };

  const handleReject = async () => {
    if (!selectedItem || !rejectReason) {
      toast.error('Alasan penolakan wajib diisi');
      return;
    }
    try {
      let data = {};
      if (selectedItem.collection === 'nwh_agents') {
        data = { approval_status: 'Rejected', status: 'Inactive', alasan_rejection: rejectReason, tanggal_rejection: new Date().toISOString() };
      } else if (selectedItem.collection === 'nwh_jamaah_kesehatan') {
        data = { status_review: 'rejected', catatan_review: rejectReason, tanggal_review: new Date().toISOString() };
      } else if (selectedItem.collection === 'nwh_jamaah_dokumen') {
        data = { status_verifikasi: 'rejected', alasan_reject: rejectReason, tanggal_verifikasi: new Date().toISOString() };
      }

      await pb.collection(selectedItem.collection).update(selectedItem.recordId, data, { $autoCancel: false });
      toast.success(`${selectedItem.type} berhasil ditolak`);
      setIsRejectOpen(false);
      setRejectReason('');
      setSelectedItem(null);
      fetchDashboardData();
    } catch (err) {
      toast.error('Gagal menolak item');
    }
  };

  return (
    <AdminLayout>
      <Helmet><title>Dashboard Admin - NWH</title></Helmet>
      
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Overview Sistem</h1>
          <p className="text-gray-500 text-sm mt-1">Ringkasan status persetujuan agen dan review dokumen.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-[#111] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-5 relative overflow-hidden">
            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
              <Clock className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Pending</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.pending}</h3>
              <p className="text-xs text-blue-600 font-medium mt-1">Butuh Review</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-5"><Clock className="w-32 h-32" /></div>
          </div>

          <div className="bg-white dark:bg-[#111] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-5 relative overflow-hidden">
            <div className="w-14 h-14 bg-green-50 dark:bg-green-900/30 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
              <CheckCircle className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Approved</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.approved}</h3>
              <p className="text-xs text-green-600 font-medium mt-1">Agen Aktif</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-5"><CheckCircle className="w-32 h-32" /></div>
          </div>

          <div className="bg-white dark:bg-[#111] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-5 relative overflow-hidden">
            <div className="w-14 h-14 bg-orange-50 dark:bg-orange-900/30 text-orange-600 rounded-2xl flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Jamaah</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalJamaah}</h3>
              <p className="text-xs text-orange-600 font-medium mt-1">Sistem Keseluruhan</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-5"><Users className="w-32 h-32" /></div>
          </div>
        </div>
      )}

      <div className="admin-table-container mb-10">
        <div className="p-5 border-b border-[hsl(var(--border))] flex items-center justify-between bg-white dark:bg-[#111]">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Action Required (Need Review)</h2>
          </div>
        </div>
        
        {loading ? (
          <div className="p-6 space-y-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : activities.length === 0 ? (
          <div className="p-12 flex flex-col items-center text-center">
            <CheckCircle className="w-12 h-12 text-green-500/50 mb-3" />
            <p className="font-semibold text-gray-900 dark:text-white">Semua Selesai</p>
            <p className="text-sm text-gray-500">Tidak ada item yang membutuhkan review saat ini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white dark:bg-[#0a0a0a]">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th>Nama/Subjek</th>
                  <th>Aktivitas</th>
                  <th>Waktu Submit</th>
                  <th className="text-center">Status</th>
                  <th className="text-right">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody>
                {activities.map(act => (
                  <tr key={act.id}>
                    <td>
                      <span className="font-semibold text-gray-900 dark:text-white">{act.type}</span>
                    </td>
                    <td className="font-medium">{act.name || '-'}</td>
                    <td className="text-gray-600 dark:text-gray-400">{act.action}</td>
                    <td className="text-gray-500">{new Date(act.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}</td>
                    <td className="text-center"><span className="admin-badge-orange">Pending</span></td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => { setSelectedItem(act); setIsApproveOpen(true); }}
                          className="px-3 py-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => { setSelectedItem(act); setIsRejectOpen(true); }}
                          className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bahana Assistant placed at the bottom for Admin */}
      <BahanaAssistant forceAdmin={true} />

      {/* Approve Modal */}
      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Konfirmasi Persetujuan</DialogTitle></DialogHeader>
          <div className="py-4 text-sm text-gray-600 dark:text-gray-300">
            Setujui <strong>{selectedItem?.type}</strong> untuk <strong>{selectedItem?.name}</strong>? Tindakan ini akan memperbarui status secara otomatis.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveOpen(false)}>Batal</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove}>Ya, Setujui</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Tolak & Berikan Catatan</DialogTitle></DialogHeader>
          <div className="py-4 space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Alasan Penolakan</label>
            <textarea 
              value={rejectReason} 
              onChange={(e) => setRejectReason(e.target.value)} 
              placeholder="Contoh: KTP kurang jelas, usia di bawah standar..."
              className="w-full min-h-[100px] p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-black/50 focus:ring-2 focus:ring-red-500 outline-none text-sm resize-y text-gray-900 dark:text-white"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleReject}>Tolak (Reject)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
    </AdminLayout>
  );
};

export default AdminDashboard;