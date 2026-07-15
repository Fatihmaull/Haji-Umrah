import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, Edit, Trash2, Eye } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminJamaahPage = () => {
  const [jamaahs, setJamaahs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedJamaah, setSelectedJamaah] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editForm, setEditForm] = useState({});

  const fetchJamaah = async () => {
    setLoading(true);
    try {
      // (M6) Pakai endpoint khusus yang memasking NIK per-role, bukan proxy generik
      // yang (kini) menyembunyikan NIK & tidak melakukan masking.
      const API = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API}/api/jamaah/list`, {
        headers: { Authorization: `Bearer ${pb.authStore.token}` }
      });
      if (!res.ok) throw new Error('fetch gagal');
      const records = await res.json();
      setJamaahs(Array.isArray(records) ? records : []);
    } catch (error) {
      toast.error('Gagal mengambil data jamaah');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJamaah(); }, []);

  const handleEditSave = async () => {
    try {
      const payload = { ...editForm };
      if (!payload.password || payload.password.trim() === '') {
        delete payload.password;
      }
      await pb.collection('nwh_jamaah').update(selectedJamaah.id, payload, { $autoCancel: false });
      toast.success('Data jamaah berhasil diperbarui');
      setIsEditOpen(false);
      fetchJamaah();
    } catch (error) {
      toast.error('Gagal menyimpan perubahan');
    }
  };

  const handleDelete = async () => {
    try {
      await pb.collection('nwh_jamaah').delete(selectedJamaah.id, { $autoCancel: false });
      toast.success('Data jamaah dihapus');
      setIsDeleteOpen(false);
      fetchJamaah();
    } catch (error) {
      toast.error('Gagal menghapus data');
    }
  };

  const filtered = jamaahs.filter(j => {
    const statusVal = j.status_jamaah || j.status || 'Baru';
    const matchFilter = filter ? statusVal.toLowerCase() === filter.toLowerCase() : true;
    const matchSearch = (j.nama||'').toLowerCase().includes(search.toLowerCase()) || (j.nup||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const renderBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'aktif') return <span className="admin-badge-green">Aktif</span>;
    if (s === 'batal') return <span className="admin-badge-red">Batal</span>;
    if (s === 'selesai') return <span className="admin-badge-gray">Selesai</span>;
    if (s === 'proses') return <span className="admin-badge-orange">Proses</span>;
    if (s === 'baru' || s === 'new') return <span className="admin-badge-gray">Baru</span>;
    return <span className="admin-badge-orange">{status || 'Baru'}</span>;
  };

  return (
    <AdminLayout>
      <Helmet><title>Manajemen Jamaah - NWH Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Jamaah</h1>
          <p className="text-gray-500 text-sm mt-1">Direktori pusat semua jamaah terdaftar.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Cari nama atau NUP..." value={search} onChange={e => setSearch(e.target.value)} className="admin-input pl-9" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="admin-input md:w-[200px]">
          <option value="">Semua Status</option>
          <option value="Baru">Baru</option>
          <option value="Proses">Proses</option>
          <option value="aktif">Aktif</option>
          <option value="selesai">Selesai</option>
          <option value="batal">Batal</option>
        </select>
      </div>

      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>NUP</th>
                <th>Nama Jamaah</th>
                <th>Paket</th>
                <th>Agen</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8">Tidak ada jamaah ditemukan</td></tr>
              ) : (
                filtered.map(j => (
                  <tr key={j.id}>
                    <td className="font-mono text-xs font-semibold">{j.nup}</td>
                    <td className="font-medium">{j.nama}</td>
                    <td>{j.paket}</td>
                    <td className="text-sm">{j.agent_name || j.expand?.agen_id?.nama || '-'}</td>
                    <td>{renderBadge(j.status_jamaah || j.status)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setSelectedJamaah(j); setIsDetailOpen(true); }} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded"><Eye className="w-4 h-4"/></button>
                        <button onClick={() => { setSelectedJamaah(j); setEditForm({nama: j.nama, paket: j.paket, status_jamaah: j.status_jamaah || j.status || 'Baru', email: j.email || '', password: ''}); setIsEditOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-4 h-4"/></button>
                        <button onClick={() => { setSelectedJamaah(j); setIsDeleteOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Detail Jamaah</DialogTitle></DialogHeader>
          {selectedJamaah && (
            <div className="admin-modal-content">
              <div className="grid grid-cols-2 gap-4">
                <div className="admin-form-group"><span className="admin-label">NUP</span><p className="font-mono">{selectedJamaah.nup}</p></div>
                <div className="admin-form-group"><span className="admin-label">Status</span><p>{renderBadge(selectedJamaah.status_jamaah)}</p></div>
                <div className="admin-form-group"><span className="admin-label">Nama</span><p>{selectedJamaah.nama}</p></div>
                <div className="admin-form-group"><span className="admin-label">Telepon</span><p>{selectedJamaah.telepon}</p></div>
                <div className="admin-form-group"><span className="admin-label">Paket</span><p>{selectedJamaah.paket}</p></div>
                <div className="admin-form-group"><span className="admin-label">Kesiapan</span><p>{selectedJamaah.status_kesiapan || 0}%</p></div>
              </div>
              <div className="p-4 bg-blue-50 text-blue-900 rounded-xl text-sm mt-4 border border-blue-100 font-mono">
                <strong className="block mb-2 font-sans text-blue-950">Akses Credentials Jamaah:</strong>
                <div className="mb-1"><strong>Email:</strong> {selectedJamaah.email || <span className="text-gray-500 italic">Belum di-set</span>}</div>
                <div className="mb-3"><strong>Password:</strong> {selectedJamaah.temp_password || <span className="text-gray-500 italic">Belum di-set (Bisa di-set via Edit)</span>}</div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="bg-white border-blue-200 hover:bg-blue-100 hover:text-blue-900 text-blue-700 h-8 font-sans"
                  onClick={() => {
                    if (!selectedJamaah.temp_password) {
                      toast.error('Password belum diset, silakan set melalui menu Edit terlebih dahulu.');
                      return;
                    }
                    navigator.clipboard.writeText(`Berikut adalah akses akun Jamaah Anda:\n\nEmail: ${selectedJamaah.email}\nPassword: ${selectedJamaah.temp_password}\n\nSilakan login untuk memantau pendaftaran Anda.`);
                    toast.success('Kredensial disalin ke clipboard');
                  }}
                >
                  Copy Credentials
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Edit Jamaah</DialogTitle></DialogHeader>
          <div className="admin-modal-content space-y-4">
            <div className="admin-form-group">
              <label className="admin-label">Nama Jamaah</label>
              <input type="text" className="admin-input" value={editForm.nama || ''} onChange={e => setEditForm({...editForm, nama: e.target.value})} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Email</label>
              <input type="email" className="admin-input" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Password Baru (Isi jika ingin reset)</label>
              <input type="text" placeholder="Kosongkan jika tidak diubah" className="admin-input" value={editForm.password || ''} onChange={e => setEditForm({...editForm, password: e.target.value})} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Paket</label>
              <input type="text" className="admin-input" value={editForm.paket || ''} onChange={e => setEditForm({...editForm, paket: e.target.value})} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Status Jamaah</label>
              <select className="admin-input" value={editForm.status_jamaah || 'Baru'} onChange={e => setEditForm({...editForm, status_jamaah: e.target.value, status: e.target.value})}>
                <option value="Baru">Baru</option>
                <option value="Proses">Proses</option>
                <option value="aktif">Aktif</option>
                <option value="selesai">Selesai</option>
                <option value="batal">Batal</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditSave}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Hapus Jamaah</DialogTitle></DialogHeader>
          <div className="py-4 text-sm">
            Tindakan ini tidak dapat dibatalkan. Yakin ingin menghapus jamaah <strong>{selectedJamaah?.nama}</strong>?
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </AdminLayout>
  );
};

export default AdminJamaahPage;