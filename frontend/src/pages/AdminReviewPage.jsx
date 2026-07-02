import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, FileCheck, Activity, Eye, Download, CheckCircle, XCircle } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext.jsx';

const AdminReviewPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'kesehatan';
  const { currentUser } = useAuth();
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [catatan, setCatatan] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      if (currentTab === 'kesehatan') {
        const records = await pb.collection('nwh_jamaah_kesehatan').getFullList({ expand: 'jamaah_id', sort: '-created', $autoCancel: false });
        setItems(records);
      } else {
        const records = await pb.collection('nwh_jamaah_dokumen').getFullList({ expand: 'jamaah_id', sort: '-created', $autoCancel: false });
        setItems(records);
      }
    } catch (error) {
      toast.error('Gagal memuat data review');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [currentTab]);

  const handleTabChange = (t) => {
    setSearchParams({ tab: t });
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  const handleReviewAction = async (status) => {
    if (status === 'rejected' && !catatan) {
      toast.error('Catatan alasan penolakan wajib diisi');
      return;
    }
    
    try {
      const coll = currentTab === 'kesehatan' ? 'nwh_jamaah_kesehatan' : 'nwh_jamaah_dokumen';
      const data = currentTab === 'kesehatan' 
        ? { status_review: status, catatan_review: catatan, tanggal_review: new Date().toISOString(), reviewed_by: currentUser?.id }
        : { status_verifikasi: status, alasan_reject: catatan, tanggal_verifikasi: new Date().toISOString(), verified_by: currentUser?.id };

      await pb.collection(coll).update(selectedItem.id, data, { $autoCancel: false });
      
      toast.success(`Review berhasil (${status})`);
      setIsModalOpen(false);
      setCatatan('');
      fetchItems();
    } catch (error) {
      toast.error('Gagal menyimpan hasil review');
    }
  };

  const renderBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'approved') return <span className="admin-badge-green">Approved</span>;
    if (s === 'rejected') return <span className="admin-badge-red">Rejected</span>;
    return <span className="admin-badge-orange">Pending Review</span>;
  };

  return (
    <AdminLayout>
      <Helmet><title>Review & Verifikasi - NWH Admin</title></Helmet>
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Pusat Review & Verifikasi</h1>
        <p className="text-gray-500 text-sm">Verifikasi dokumen dan screening kesehatan jamaah.</p>
      </div>

      <div className="flex border-b border-[hsl(var(--border))] mb-6 overflow-x-auto hide-scrollbar">
        <button onClick={() => handleTabChange('kesehatan')} className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${currentTab==='kesehatan' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
          <Activity className="w-4 h-4" /> Review Kesehatan
        </button>
        <button onClick={() => handleTabChange('dokumen')} className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${currentTab==='dokumen' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
          <FileCheck className="w-4 h-4" /> Review Dokumen
        </button>
      </div>

      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              {currentTab === 'kesehatan' ? (
                <tr><th>NUP</th><th>Nama Jamaah</th><th>Tanggal Submit</th><th>Status</th><th className="text-right">Aksi</th></tr>
              ) : (
                <tr><th>Nama Jamaah</th><th>Tipe Dokumen</th><th>File</th><th>Tanggal Upload</th><th>Status</th><th className="text-right">Aksi</th></tr>
              )}
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={6} className="text-center py-8">Memuat data...</td></tr> : 
               items.length === 0 ? <tr><td colSpan={6} className="text-center py-8">Tidak ada item review.</td></tr> : 
               items.map(item => (
                <tr key={item.id}>
                  {currentTab === 'kesehatan' ? (
                    <>
                      <td className="font-mono text-xs">{item.expand?.jamaah_id?.nup || '-'}</td>
                      <td className="font-medium">{item.expand?.jamaah_id?.nama || '-'}</td>
                      <td>{new Date(item.created).toLocaleDateString('id-ID')}</td>
                      <td>{renderBadge(item.status_review)}</td>
                    </>
                  ) : (
                    <>
                      <td className="font-medium">{item.expand?.jamaah_id?.nama || '-'}</td>
                      <td>{item.tipe_dokumen || '-'}</td>
                      <td className="text-xs text-gray-500 truncate max-w-[150px]">{item.file}</td>
                      <td>{new Date(item.tanggal_upload || item.created).toLocaleDateString('id-ID')}</td>
                      <td>{renderBadge(item.status_verifikasi)}</td>
                    </>
                  )}
                  <td className="text-right">
                    <button onClick={() => { setSelectedItem(item); setCatatan(currentTab==='kesehatan'? item.catatan_review:item.alasan_reject || ''); setIsModalOpen(true); }} className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-medium flex items-center gap-1.5 ml-auto">
                      <Eye className="w-3.5 h-3.5"/> Cek
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>Review {currentTab === 'kesehatan' ? 'Kesehatan' : 'Dokumen'}</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="admin-modal-content space-y-5">
              <div className="p-3 bg-gray-50 rounded-lg text-sm border border-gray-100">
                <span className="block text-gray-500 text-xs mb-1">Jamaah</span>
                <span className="font-semibold text-gray-900">{selectedItem.expand?.jamaah_id?.nama || 'Unknown'} (NUP: {selectedItem.expand?.jamaah_id?.nup || '-'})</span>
              </div>
              
              {currentTab === 'kesehatan' ? (
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div><span className="admin-label text-xs">Riwayat Penyakit</span><p className="text-sm font-medium">{selectedItem.riwayat_penyakit || 'Tidak ada'}</p></div>
                  <div><span className="admin-label text-xs">Detail Penyakit</span><p className="text-sm">{selectedItem.detail_penyakit || '-'}</p></div>
                  <div><span className="admin-label text-xs">Alergi</span><p className="text-sm font-medium">{selectedItem.alergi || 'Tidak ada'}</p></div>
                  <div><span className="admin-label text-xs">Kondisi Fisik</span><p className="text-sm">{selectedItem.kondisi_fisik || '-'}</p></div>
                  <div><span className="admin-label text-xs">Mobilitas</span><p className="text-sm">{selectedItem.mobilitas || '-'}</p></div>
                  <div><span className="admin-label text-xs">Obat Rutin</span><p className="text-sm">{selectedItem.obat_obatan || '-'}</p></div>
                  <div><span className="admin-label text-xs">Vaksinasi</span><p className="text-sm">{selectedItem.vaksinasi || '-'}</p></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{selectedItem.tipe_dokumen}</p>
                      <p className="text-xs text-gray-500">{selectedItem.file}</p>
                    </div>
                    <button onClick={() => window.open(pb.files.getURL(selectedItem, selectedItem.file), '_blank')} className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-xs font-medium inline-flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5"/> Buka File
                    </button>
                  </div>
                </div>
              )}

              <div className="admin-form-group pt-2 border-t">
                <label className="admin-label">Catatan Review (Opsional jika Approve, Wajib jika Reject)</label>
                <textarea className="admin-textarea h-20" placeholder="Tuliskan alasan penolakan atau catatan tambahan..." value={catatan} onChange={e=>setCatatan(e.target.value)} />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Tutup</Button>
            <Button variant="destructive" onClick={() => handleReviewAction('rejected')} className="bg-red-600 hover:bg-red-700">Tolak (Reject)</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleReviewAction('approved')}>Setujui (Approve)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminReviewPage;