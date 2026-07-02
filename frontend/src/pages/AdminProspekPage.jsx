import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, Edit } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminProspekPage = () => {
  const [prospeks, setProspeks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedProspek, setSelectedProspek] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});

  const fetchProspek = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('prospek_akad').getFullList({ sort: '-created', $autoCancel: false });
      setProspeks(records);
    } catch (error) {
      toast.error('Gagal mengambil data prospek');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProspek(); }, []);

  const handleEditSave = async () => {
    try {
      await pb.collection('prospek_akad').update(selectedProspek.id, editForm, { $autoCancel: false });
      toast.success('Status prospek diperbarui');
      setIsEditOpen(false);
      fetchProspek();
    } catch (error) {
      toast.error('Gagal memperbarui status');
    }
  };

  const filtered = prospeks.filter(p => {
    const matchFilter = filter ? p.status_pipeline === filter || p.status === filter : true;
    const matchSearch = (p.nama||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const renderBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('lunas') || s.includes('akad')) return <span className="admin-badge-green">{status}</span>;
    if (s.includes('batal')) return <span className="admin-badge-red">{status}</span>;
    if (s.includes('negosiasi') || s.includes('follow')) return <span className="admin-badge-orange">{status}</span>;
    return <span className="admin-badge-gray">{status || 'Prospek'}</span>;
  };

  return (
    <AdminLayout>
      <Helmet><title>Manajemen Prospek - NWH Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Prospek</h1>
          <p className="text-gray-500 text-sm mt-1">Pantau pipeline penjualan dari seluruh agen.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Cari prospek..." value={search} onChange={e => setSearch(e.target.value)} className="admin-input pl-9" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="admin-input md:w-[200px]">
          <option value="">Semua Status</option>
          <option value="Prospek baru">Prospek Baru</option>
          <option value="Negosiasi">Negosiasi</option>
          <option value="Akad">Akad</option>
          <option value="Batal">Batal</option>
        </select>
      </div>

      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Prospek</th>
                <th>Paket/Unit</th>
                <th>Tanggal Kontak</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8">Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8">Tidak ada prospek ditemukan</td></tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id}>
                    <td className="font-medium">{p.nama}</td>
                    <td>{p.paket || '-'}</td>
                    <td>{new Date(p.created).toLocaleDateString('id-ID')}</td>
                    <td>{renderBadge(p.status)}</td>
                    <td className="text-right">
                      <button 
                        onClick={() => { setSelectedProspek(p); setEditForm({status: p.status, catatan: p.catatan}); setIsEditOpen(true); }} 
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-transparent hover:border-blue-100 transition-colors"
                      >
                        <Edit className="w-4 h-4"/>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Update Status Prospek</DialogTitle></DialogHeader>
          <div className="admin-modal-content space-y-4">
            <div className="admin-form-group">
              <label className="admin-label">Status Pipeline</label>
              <select className="admin-input" value={editForm.status || ''} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                <option value="Prospek baru">Prospek Baru</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Negosiasi">Negosiasi</option>
                <option value="Akad">Akad</option>
                <option value="Batal">Batal</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Catatan</label>
              <textarea 
                className="admin-textarea" 
                value={editForm.catatan || ''} 
                onChange={e => setEditForm({...editForm, catatan: e.target.value})} 
                placeholder="Tambahkan catatan perkembangan..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditSave}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </AdminLayout>
  );
};

export default AdminProspekPage;