import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout.jsx';
import { Search, Plus, Edit, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import useAgentId from '@/hooks/useAgentId.js';

const ManajemenJamaahPage = () => {
  const { currentUser } = useAuth();
  const { agentId } = useAgentId();
  const [jamaahs, setJamaahs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [filterPaket, setFilterPaket] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [paketOptions, setPaketOptions] = useState([]);
  const [availablePakets, setAvailablePakets] = useState([]);
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  // Form State
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nama: '', 
    email: '', 
    telepon: '', 
    paket: 'Umrah Standar', 
    tanggal_pendaftaran: '',
    consent_syarat_ketentuan: 0,
    consent_kebijakan_refund: 0,
    consent_data_pribadi: 0,
    butuh_kursi_roda: 0,
    butuh_rawat_jalan: 0,
    ibu_hamil: 0,
    usia: '',
    golongan_darah: 'A',
    catatan_medis_khusus: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchJamaah();
    (async () => {
      try {
        const paket = await pb.collection('nwh_paket').getFullList({ $autoCancel: false });
        const activePakets = paket.filter(p => p.status !== 'suspended' && p.status !== 'nonactive');
        setAvailablePakets(activePakets);
        setPaketOptions(activePakets.map(p => p.nama_paket || p.nama).filter(Boolean));
      } catch (e) { /* opsi paket opsional */ }
    })();
  }, []);

  const fetchJamaah = async () => {
    try {
      setLoading(true);
      const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(currentUser?.role);
      const filter = isAdmin ? '' : (agentId ? `agen_id = "${agentId}"` : '');
      const records = await pb.collection('nwh_jamaah').getFullList({ 
        sort: '-created',
        filter,
        $autoCancel: false 
      });
      setJamaahs(records);
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengambil data jamaah dari server.');
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  const filteredJamaah = useMemo(() => {
    return jamaahs.filter(j => {
      const matchSearch = j.nama?.toLowerCase().includes(search.toLowerCase());
      const matchPaket = filterPaket === 'Semua' || j.paket === filterPaket;
      const matchStatus = filterStatus === 'Semua' || (j.status_pembayaran || 'Pending') === filterStatus;
      return matchSearch && matchPaket && matchStatus;
    });
  }, [jamaahs, search, filterPaket, filterStatus]);

  // Handlers
  const handleOpenForm = (jamaah = null) => {
    setErrors({});
    if (jamaah) {
      setEditingId(jamaah.id);
      setFormData({
        nama: jamaah.nama || '',
        email: jamaah.email || '',
        telepon: jamaah.telepon || '',
        paket: jamaah.paket || 'Umrah Standar',
        tanggal_pendaftaran: jamaah.tanggal_pendaftaran ? jamaah.tanggal_pendaftaran.split(' ')[0] : new Date().toISOString().split('T')[0],
        consent_syarat_ketentuan: jamaah.consent_syarat_ketentuan || 0,
        consent_kebijakan_refund: jamaah.consent_kebijakan_refund || 0,
        consent_data_pribadi: jamaah.consent_data_pribadi || 0,
        butuh_kursi_roda: jamaah.butuh_kursi_roda || 0,
        butuh_rawat_jalan: jamaah.butuh_rawat_jalan || 0,
        ibu_hamil: jamaah.ibu_hamil || 0,
        usia: jamaah.usia || '',
        golongan_darah: jamaah.golongan_darah || 'A',
        catatan_medis_khusus: jamaah.catatan_medis_khusus || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        nama: '',
        email: '',
        telepon: '',
        paket: paketOptions[0] || 'Umrah Reguler 9 Hari',
        tanggal_pendaftaran: new Date().toISOString().split('T')[0],
        consent_syarat_ketentuan: 0,
        consent_kebijakan_refund: 0,
        consent_data_pribadi: 0,
        butuh_kursi_roda: 0,
        butuh_rawat_jalan: 0,
        ibu_hamil: 0,
        usia: '',
        golongan_darah: 'A',
        catatan_medis_khusus: ''
      });
    }
    setIsFormOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nama.trim()) newErrors.nama = 'Nama wajib diisi';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid';
    }
    if (!formData.telepon.trim()) newErrors.telepon = 'No telepon wajib diisi';
    if (!formData.tanggal_pendaftaran) newErrors.tanggal_pendaftaran = 'Tanggal daftar wajib diisi';
    
    // For new registrations only, enforce digital consent checklist
    if (!editingId) {
      if (!formData.consent_syarat_ketentuan || !formData.consent_kebijakan_refund || !formData.consent_data_pribadi) {
        newErrors.consent = 'Semua persetujuan digital wajib dicentang sebelum submit';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const selectedPaket = availablePakets.find(p => (p.nama_paket || p.nama) === formData.paket);
      const price = selectedPaket ? (selectedPaket.harga || selectedPaket.harga_base || 0) : 0;

      const payload = {
        nama: formData.nama,
        email: formData.email,
        telepon: formData.telepon,
        paket: formData.paket,
        harga_paket: price,
        nominal: price,
        tanggal_pendaftaran: `${formData.tanggal_pendaftaran} 00:00:00.000Z`,
        butuh_kursi_roda: formData.butuh_kursi_roda ? 1 : 0,
        butuh_rawat_jalan: formData.butuh_rawat_jalan ? 1 : 0,
        ibu_hamil: formData.ibu_hamil ? 1 : 0,
        usia: formData.usia ? parseInt(formData.usia) : null,
        golongan_darah: formData.golongan_darah,
        catatan_medis_khusus: formData.catatan_medis_khusus
      };

      if (editingId) {
        await pb.collection('nwh_jamaah').update(editingId, payload, { $autoCancel: false });
        toast.success('Data jamaah berhasil diperbarui');
      } else {
        await pb.collection('nwh_jamaah').create({
          ...payload,
          status: 'Proses',
          status_jamaah: 'Proses',
          status_pembayaran: 'Pending',
          status_logistik: 'Belum Siap',
          agen_id: agentId || currentUser?.id || '',
          consent_syarat_ketentuan: formData.consent_syarat_ketentuan ? 1 : 0,
          consent_kebijakan_refund: formData.consent_kebijakan_refund ? 1 : 0,
          consent_data_pribadi: formData.consent_data_pribadi ? 1 : 0
        }, { $autoCancel: false });
        toast.success('Jamaah baru berhasil ditambahkan');
      }
      setIsFormOpen(false);
      fetchJamaah();
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Terjadi kesalahan saat menyimpan data.');
    }
  };

  const confirmDelete = (id) => {
    setEditingId(id);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    try {
      await pb.collection('nwh_jamaah').delete(editingId, { $autoCancel: false });
      toast.success('Data jamaah berhasil dihapus');
      setIsDeleteOpen(false);
      fetchJamaah();
    } catch (error) {
      console.error(error);
      toast.error('Gagal menghapus data.');
    }
  };

  return (
    <Layout>
      <Helmet><title>Manajemen Jamaah - BOM Portal</title></Helmet>

      {/* Modern Redesigned Header Section */}
      <div className="bg-gradient-to-b from-[hsl(var(--header-bg-light))] to-[hsl(var(--header-bg-white))] rounded-lg border border-[hsl(var(--header-border-color))] p-8 mb-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center animate-fade-in">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Jamaah</h1>
          <p className="text-sm text-gray-600 mt-2">Kelola data jamaah, pendaftaran, dan kebutuhan medis khusus.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama jamaah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-900 placeholder:text-gray-400 header-transition header-focus-state"
            />
          </div>

          <select
            value={filterPaket}
            onChange={(e) => setFilterPaket(e.target.value)}
            className="bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state cursor-pointer"
          >
            <option value="Semua">Semua Paket</option>
            {paketOptions.map(nama => <option key={nama} value={nama}>{nama}</option>)}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state cursor-pointer"
          >
            <option value="Semua">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Cicilan">Cicilan</option>
            <option value="Pending">Pending</option>
            <option value="Batal">Batal</option>
          </select>

          <button
            onClick={() => handleOpenForm()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 shadow-sm flex items-center justify-center whitespace-nowrap"
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Jamaah
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      ) : jamaahs.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center p-16 text-center bg-white border border-[hsl(var(--header-border-color))] rounded-lg shadow-sm animate-slide-up">
          <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
            <Users className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Belum ada data jamaah</h3>
          <p className="text-base text-gray-500 mb-8 max-w-lg leading-relaxed">
            Mulai kelola pendaftaran, pembayaran, dan dokumen dengan menambahkan data jamaah pertama Anda ke dalam sistem kami.
          </p>
          <button 
            onClick={() => handleOpenForm()} 
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-md transition-colors flex items-center font-medium shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" /> Tambah Jamaah Pertama
          </button>
        </div>
      ) : (
        /* Table Card */
        <div className="bom-card p-0 overflow-hidden animate-slide-up bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-bold">No</th>
                  <th className="px-6 py-4 font-bold">Nama Jamaah</th>
                  <th className="px-6 py-4 font-bold">Paket</th>
                  <th className="px-6 py-4 font-bold">Tanggal Daftar</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Logistik</th>
                  <th className="px-6 py-4 font-bold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredJamaah.length > 0 ? (
                  filteredJamaah.map((item, index) => (
                    <tr key={item.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{item.nama}</p>
                        <p className="text-xs text-gray-500">{item.telepon} {item.email ? `• ${item.email}` : ''}</p>
                        {/* Ikon penanda kebutuhan medis khusus */}
                        <div className="flex gap-1.5 mt-1">
                          {item.butuh_kursi_roda === 1 && (
                            <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-medium">Kursi Roda</span>
                          )}
                          {item.butuh_rawat_jalan === 1 && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-medium">Rawat Jalan</span>
                          )}
                          {item.ibu_hamil === 1 && (
                            <span className="text-[10px] bg-pink-50 text-pink-700 border border-pink-200 px-1.5 py-0.2 rounded font-medium">Ibu Hamil</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.paket}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {item.tanggal_pendaftaran 
                          ? new Date(item.tanggal_pendaftaran).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                          : '-'}
                      </td>
                      <td className="px-6 py-4">
                        {(() => {
                          const st = item.status_pembayaran || 'Pending';
                          const cls = st === 'Lunas' ? 'badge-success'
                            : st === 'Cicilan' ? 'badge-info'
                            : st === 'Pending' ? 'badge-warning' : 'badge-danger';
                          return <span className={cls}>{st}</span>;
                        })()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {(() => {
                          const log = item.status_logistik || 'Belum Siap';
                          const cls = log === 'Siap Diambil' ? 'text-green-700 font-bold bg-green-50 px-2.5 py-1 rounded-full'
                            : log === 'Sudah Diambil' ? 'text-gray-500 bg-gray-50 px-2.5 py-1 rounded-full'
                            : 'text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full';
                          return <span className={cls}>{log}</span>;
                        })()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => handleOpenForm(item)}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            aria-label="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => confirmDelete(item.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <Search className="w-12 h-12 mb-4 text-gray-300" />
                        <p className="font-medium text-lg text-gray-900">Tidak ada jamaah ditemukan</p>
                        <p className="text-sm mt-1">Ubah kata kunci atau filter pencarian Anda.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-lg bg-white border-0 shadow-2xl rounded-2xl p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
          <DialogHeader className="p-6 border-b border-gray-100 bg-gray-50/50">
            <DialogTitle className="text-xl font-bold text-gray-900">
              {editingId ? 'Edit Data Jamaah' : 'Tambah Jamaah Baru'}
            </DialogTitle>
          </DialogHeader>
          <div className="p-6 space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-900 mb-1.5 block">Nama Lengkap <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state" 
                placeholder="Contoh: Budi Santoso"
                value={formData.nama}
                onChange={e => setFormData({...formData, nama: e.target.value})}
              />
              {errors.nama && <p className="text-sm text-red-500 mt-1.5">{errors.nama}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-900 mb-1.5 block">No Handphone <span className="text-red-500">*</span></label>
                <input 
                  type="tel" 
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state" 
                  placeholder="0812..."
                  value={formData.telepon}
                  onChange={e => setFormData({...formData, telepon: e.target.value})}
                />
                {errors.telepon && <p className="text-sm text-red-500 mt-1.5">{errors.telepon}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-900 mb-1.5 block">Email</label>
                <input 
                  type="email" 
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state" 
                  placeholder="opsional@email.com"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
                {errors.email && <p className="text-sm text-red-500 mt-1.5">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-900 mb-1.5 block">Pilihan Paket <span className="text-red-500">*</span></label>
                <select 
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state"
                  value={formData.paket}
                  onChange={e => setFormData({...formData, paket: e.target.value})}
                >
                  {(paketOptions.length ? paketOptions : [formData.paket]).map(nama => (
                    <option key={nama} value={nama}>{nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-900 mb-1.5 block">Tanggal Daftar <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state" 
                  value={formData.tanggal_pendaftaran}
                  onChange={e => setFormData({...formData, tanggal_pendaftaran: e.target.value})}
                />
                {errors.tanggal_pendaftaran && <p className="text-sm text-red-500 mt-1.5">{errors.tanggal_pendaftaran}</p>}
              </div>
            </div>

            {/* SECTION MEDIS */}
            <div className="border-t border-gray-100 pt-4 space-y-4">
              <h4 className="text-sm font-bold text-gray-800">Manifes Medis & Kebutuhan Khusus</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-900 mb-1.5 block">Usia</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state" 
                    placeholder="Contoh: 45"
                    value={formData.usia}
                    onChange={e => setFormData({...formData, usia: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 mb-1.5 block">Golongan Darah</label>
                  <select 
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state"
                    value={formData.golongan_darah}
                    onChange={e => setFormData({...formData, golongan_darah: e.target.value})}
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                    checked={formData.butuh_kursi_roda === 1}
                    onChange={e => setFormData({...formData, butuh_kursi_roda: e.target.checked ? 1 : 0})}
                  />
                  Memerlukan Kursi Roda
                </label>

                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                    checked={formData.butuh_rawat_jalan === 1}
                    onChange={e => setFormData({...formData, butuh_rawat_jalan: e.target.checked ? 1 : 0})}
                  />
                  Rawat Jalan Aktif
                </label>

                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                    checked={formData.ibu_hamil === 1}
                    onChange={e => setFormData({...formData, ibu_hamil: e.target.checked ? 1 : 0})}
                  />
                  Ibu Hamil
                </label>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-900 mb-1.5 block">Catatan Medis Khusus</label>
                <textarea 
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 header-transition header-focus-state h-20 resize-none" 
                  placeholder="Riwayat penyakit, alergi obat/makanan, atau detail medis lainnya..."
                  value={formData.catatan_medis_khusus}
                  onChange={e => setFormData({...formData, catatan_medis_khusus: e.target.value})}
                />
              </div>
            </div>

            {/* SECTION CONSENT (Only visible for new records) */}
            {!editingId && (
              <div className="border-t border-amber-100 bg-amber-50/50 p-4 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider">Digital Consent & Persetujuan</h4>
                
                <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer leading-normal">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5" 
                    checked={formData.consent_syarat_ketentuan === 1}
                    onChange={e => setFormData({...formData, consent_syarat_ketentuan: e.target.checked ? 1 : 0})}
                  />
                  <span>Jamaah menyatakan menyetujui seluruh <Link to="/syarat-ketentuan" target="_blank" className="text-blue-600 hover:underline"><strong>Syarat & Ketentuan</strong></Link> perjalanan NWH. <span className="text-red-500">*</span></span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer leading-normal">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5" 
                    checked={formData.consent_kebijakan_refund === 1}
                    onChange={e => setFormData({...formData, consent_kebijakan_refund: e.target.checked ? 1 : 0})}
                  />
                  <span>Jamaah menyatakan mengerti dan menyetujui <strong>Kebijakan Refund</strong>/pembatalan. <span className="text-red-500">*</span></span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer leading-normal">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5" 
                    checked={formData.consent_data_pribadi === 1}
                    onChange={e => setFormData({...formData, consent_data_pribadi: e.target.checked ? 1 : 0})}
                  />
                  <span>Jamaah memberikan consent pemrosesan <strong>data pribadi</strong> untuk kelengkapan manifest penerbangan & visa. <span className="text-red-500">*</span></span>
                </label>

                {errors.consent && <p className="text-xs text-red-500 font-medium">{errors.consent}</p>}
              </div>
            )}
            
            {editingId && (
              <div className="p-4 bg-blue-50/80 text-blue-900 rounded-xl text-sm border border-blue-100 font-mono">
                <strong className="block mb-2 font-sans text-blue-950">Akses Kredensial Jamaah:</strong>
                <div className="mb-1"><strong>Email:</strong> {formData.email || <span className="text-gray-500 italic">Belum di-set</span>}</div>
                <div><strong>Password:</strong> {formData.temp_password || <span className="text-gray-500 italic">Belum di-set (Minta Admin)</span>}</div>
                <p className="text-xs font-sans text-blue-700 mt-2 opacity-80">Berikan kredensial ini kepada jamaah agar mereka bisa login ke portal mereka sendiri.</p>
              </div>
            )}

          </div>
          <DialogFooter className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3 sm:justify-end">
            <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors" onClick={() => setIsFormOpen(false)}>Batal</button>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors shadow-sm" onClick={handleSave}>
              {editingId ? 'Simpan Perubahan' : 'Tambah Jamaah'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-sm bg-white border-0 shadow-2xl rounded-2xl p-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
            <Trash2 className="w-8 h-8" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl text-center font-bold text-gray-900">Hapus Data Jamaah?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500 mt-2 mb-8">
            Data yang dihapus tidak dapat dikembalikan. Apakah Anda yakin ingin melanjutkan?
          </p>
          <div className="flex gap-3 justify-center">
            <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors flex-1" onClick={() => setIsDeleteOpen(false)}>Batal</button>
            <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 shadow-sm" onClick={handleDelete}>Hapus Data</button>
          </div>
        </DialogContent>
      </Dialog>

    </Layout>
  );
};

export default ManajemenJamaahPage;