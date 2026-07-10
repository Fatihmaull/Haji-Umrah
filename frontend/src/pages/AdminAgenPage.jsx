import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, UserCheck, XCircle, Eye, PauseCircle, PlayCircle, Edit } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminAgenPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [credentials, setCredentials] = useState(null);
  const [isCredentialsOpen, setIsCredentialsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ email: '', password: '' });

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('nwh_agents').getFullList({ sort: '-created', $autoCancel: false });
      setAgents(records);
    } catch (error) {
      toast.error('Gagal mengambil data agen');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAgents(); }, []);

  const handleApprove = async () => {
    try {
      const updated = await pb.collection('nwh_agents').update(selectedAgent.id, {
        approval_status: 'Approved',
        status: 'Active',
        tanggal_approval: new Date().toISOString()
      }, { $autoCancel: false });
      
      setIsApproveOpen(false);
      if (updated.temp_password) {
        setCredentials({
          email: updated.email,
          password: updated.temp_password,
          nama: updated.nama
        });
        setIsCredentialsOpen(true);
      } else {
        toast.success('Agen berhasil di-approve');
      }
      fetchAgents();
    } catch (error) {
      toast.error('Gagal menyetujui agen');
    }
  };

  const handleReject = async () => {
    if(!rejectReason) { toast.error('Alasan penolakan wajib diisi'); return; }
    try {
      await pb.collection('nwh_agents').update(selectedAgent.id, {
        approval_status: 'Rejected',
        status: 'Inactive',
        alasan_rejection: rejectReason,
        tanggal_rejection: new Date().toISOString()
      }, { $autoCancel: false });
      toast.success('Agen ditolak');
      setIsRejectOpen(false);
      setRejectReason('');
      fetchAgents();
    } catch (error) {
      toast.error('Gagal menolak agen');
    }
  };

  const handleToggleSuspend = async (agent, newStatus) => {
    try {
      await pb.collection('nwh_agents').update(agent.id, {
        status: newStatus
      }, { $autoCancel: false });
      
      const msg = newStatus === 'Active' ? 'Akses agen berhasil diaktifkan kembali' : 'Akses agen berhasil ditangguhkan (suspend)';
      toast.success(msg);
      fetchAgents();
    } catch (error) {
      toast.error('Gagal mengubah status penangguhan agen');
    }
  };

  const handleEditSave = async () => {
    if (!editForm.email) {
      toast.error('Email wajib diisi');
      return;
    }
    try {
      const payload = { email: editForm.email };
      if (editForm.password && editForm.password.trim() !== '') {
        payload.password = editForm.password;
      }
      await pb.collection('nwh_agents').update(selectedAgent.id, payload, { $autoCancel: false });
      toast.success('Akun agen berhasil diperbarui');
      setIsEditOpen(false);
      fetchAgents();
    } catch (error) {
      toast.error('Gagal memperbarui akun agen');
    }
  };

  const filteredAgents = agents.filter(a => {
    const matchFilter = filter ? (a.approval_status || '').toLowerCase() === filter.toLowerCase() : true;
    const matchSearch = (a.nama||'').toLowerCase().includes(search.toLowerCase()) || (a.email||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const renderBadge = (agen) => {
    const appStatus = (agen.approval_status || '').toLowerCase();
    if (appStatus === 'approved') {
      if (agen.status === 'Inactive') {
        return (
          <span className="flex flex-col gap-1 w-fit">
            <span className="admin-badge-green text-center">Approved</span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 text-center">Suspended</span>
          </span>
        );
      }
      return <span className="admin-badge-green">Approved</span>;
    }
    if (appStatus === 'rejected') return <span className="admin-badge-red">Rejected</span>;
    return <span className="admin-badge-orange">Pending</span>;
  };

  return (
    <AdminLayout>
      <Helmet><title>Manajemen Agen - NWH Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Agen</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola registrasi dan persetujuan mitra agen.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Cari nama atau email..." value={search} onChange={e => setSearch(e.target.value)} className="admin-input pl-9" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="admin-input md:w-[200px]">
          <option value="">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Kontak</th>
                <th>Referral Code</th>
                <th>Tanggal Daftar</th>
                <th>Status Approval</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Memuat data...</td></tr>
              ) : filteredAgents.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8">Tidak ada agen ditemukan</td></tr>
              ) : (
                filteredAgents.map(agen => (
                  <tr key={agen.id}>
                    <td className="font-medium">{agen.nama}</td>
                    <td>
                      <div className="text-sm">{agen.email}</div>
                      <div className="text-xs text-gray-500">{agen.phone}</div>
                    </td>
                    <td>
                      <span className="font-mono bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs">
                        {agen.referral_code || '-'}
                      </span>
                    </td>
                    <td>{new Date(agen.created).toLocaleDateString('id-ID')}</td>
                     <td>{renderBadge(agen)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setSelectedAgent(agen); setIsDetailOpen(true); }} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded" title="Detail"><Eye className="w-4 h-4"/></button>
                        <button onClick={() => { setSelectedAgent(agen); setEditForm({email: agen.email, password: ''}); setIsEditOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Edit Akun"><Edit className="w-4 h-4"/></button>
                        
                        {((agen.approval_status || '').toLowerCase() !== 'approved') ? (
                          <>
                            <button onClick={() => { setSelectedAgent(agen); setIsApproveOpen(true); }} className="p-1.5 text-green-600 hover:bg-green-50 rounded" title="Approve"><UserCheck className="w-4 h-4"/></button>
                            {((agen.approval_status || '').toLowerCase() !== 'rejected') && (
                              <button onClick={() => { setSelectedAgent(agen); setIsRejectOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Reject"><XCircle className="w-4 h-4"/></button>
                            )}
                          </>
                        ) : (
                          <>
                            {agen.status === 'Active' ? (
                              <button onClick={() => handleToggleSuspend(agen, 'Inactive')} className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded" title="Suspend"><PauseCircle className="w-4 h-4"/></button>
                            ) : (
                              <button onClick={() => handleToggleSuspend(agen, 'Active')} className="p-1.5 text-green-600 hover:bg-green-50 rounded" title="Re-activate"><PlayCircle className="w-4 h-4"/></button>
                            )}
                            <button onClick={() => { setSelectedAgent(agen); setIsRejectOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Revoke"><XCircle className="w-4 h-4"/></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Detail Agen</DialogTitle></DialogHeader>
          {selectedAgent && (
            <div className="admin-modal-content">
              <div className="admin-form-group">
                <span className="admin-label">Nama Lengkap</span>
                <p className="text-sm font-medium">{selectedAgent.nama}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="admin-form-group">
                  <span className="admin-label">Email</span>
                  <p className="text-sm">{selectedAgent.email}</p>
                </div>
                <div className="admin-form-group">
                  <span className="admin-label">Telepon</span>
                  <p className="text-sm">{selectedAgent.phone}</p>
                </div>
              </div>
              <div className="admin-form-group">
                <span className="admin-label">Alamat & Kota</span>
                <p className="text-sm">{selectedAgent.alamat}, {selectedAgent.kota}</p>
              </div>
              <div className="admin-form-group">
                <span className="admin-label">Rekening Bank</span>
                <p className="text-sm">{selectedAgent.nama_bank} - {selectedAgent.rekening} ({selectedAgent.atas_nama})</p>
              </div>
              {selectedAgent.approval_status === 'Rejected' && (
                <div className="p-3 bg-red-50 text-red-800 rounded-lg text-sm mt-4 border border-red-100">
                  <strong className="block mb-1">Alasan Penolakan:</strong>
                  {selectedAgent.alasan_rejection}
                </div>
              )}
              {selectedAgent.temp_password && (
                <div className="p-4 bg-blue-50 text-blue-900 rounded-xl text-sm mt-4 border border-blue-100 font-mono">
                  <strong className="block mb-2 font-sans text-blue-950">Akses Credentials Agen:</strong>
                  <div className="mb-1"><strong>Username/Email:</strong> {selectedAgent.email}</div>
                  <div className="mb-3"><strong>Password:</strong> {selectedAgent.temp_password}</div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-white border-blue-200 hover:bg-blue-100 hover:text-blue-900 text-blue-700 h-8 font-sans"
                    onClick={() => {
                      navigator.clipboard.writeText(`Berikut adalah akses akun Agen Anda:\n\nUsername/Email: ${selectedAgent.email}\nPassword: ${selectedAgent.temp_password}\n\nSilakan masuk ke dashboard kemitraan.`);
                      toast.success('Kredensial disalin ke clipboard');
                    }}
                  >
                    Salin Kredensial Akses
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Konfirmasi Persetujuan</DialogTitle></DialogHeader>
          <div className="py-4 text-sm">
            Apakah Anda yakin ingin menyetujui pendaftaran agen <strong>{selectedAgent?.nama}</strong>? Akun login akan otomatis dibuat untuk agen ini.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveOpen(false)}>Batal</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove}>Ya, Setujui</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Tolak Pendaftaran Agen</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm">Silakan masukkan alasan penolakan untuk <strong>{selectedAgent?.nama}</strong>.</p>
            <textarea 
              value={rejectReason} 
              onChange={(e) => setRejectReason(e.target.value)} 
              placeholder="Alasan penolakan..."
              className="admin-textarea"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleReject}>Tolak Agen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCredentialsOpen} onOpenChange={setIsCredentialsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Pendaftaran Agen Disetujui</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm">Akun untuk agen <strong>{credentials?.nama}</strong> berhasil dibuat dengan akses berikut:</p>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 font-mono text-sm space-y-2 text-gray-800">
              <div><strong>Username/Email:</strong> {credentials?.email}</div>
              <div><strong>Password:</strong> {credentials?.password}</div>
            </div>
            <p className="text-xs text-gray-500">
              Kirimkan kredensial ini secara manual ke agen via WhatsApp atau Email agar mereka dapat login.
            </p>
          </div>
          <DialogFooter>
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white w-full" 
              onClick={() => {
                navigator.clipboard.writeText(`Berikut adalah akses akun Agen Anda:\n\nUsername/Email: ${credentials?.email}\nPassword: ${credentials?.password}\n\nSilakan masuk ke dashboard kemitraan.`);
                toast.success('Kredensial disalin ke clipboard');
                setIsCredentialsOpen(false);
              }}
            >
              Salin Kredensial & Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Agent Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md bg-white p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">Edit Akun Agen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 my-4">
            <div className="admin-form-group">
              <label className="admin-label text-xs font-semibold text-gray-700">Nama Agen</label>
              <p className="text-sm font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border">{selectedAgent?.nama}</p>
            </div>
            <div className="admin-form-group">
              <label className="admin-label text-xs font-semibold text-gray-700">Email Agen *</label>
              <input 
                type="email" 
                className="admin-input w-full p-3 rounded-lg border mt-1" 
                value={editForm.email} 
                onChange={e => setEditForm({ ...editForm, email: e.target.value })} 
              />
            </div>
            <div className="admin-form-group">
              <label className="admin-label text-xs font-semibold text-gray-700">Password Baru (Isi jika ingin reset)</label>
              <input 
                type="text" 
                placeholder="Masukkan password baru..." 
                className="admin-input w-full p-3 rounded-lg border mt-1" 
                value={editForm.password} 
                onChange={e => setEditForm({ ...editForm, password: e.target.value })} 
              />
              <p className="text-[10px] text-gray-400 mt-1">Kosongkan jika tidak ingin mengubah password.</p>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditSave} className="bg-blue-600 hover:bg-blue-700 text-white">Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </AdminLayout>
  );
};

export default AdminAgenPage;