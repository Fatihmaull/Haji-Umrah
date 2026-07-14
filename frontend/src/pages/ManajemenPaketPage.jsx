import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, Plus, Edit, ShieldAlert, CheckCircle, Ban, Image, FileText, AlertCircle, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';

const ManajemenPaketPage = () => {
  const { currentUser } = useAuth();
  const [paketList, setPaketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    nama: '',
    brand: 'NWH',
    kategori: 'Umrah',
    harga: '',
    durasi_hari: 9,
    fasilitas: '',
    deskripsi: '',
    status: 'active'
  });
  
  const [fotoFile, setFotoFile] = useState(null);
  const [flyerFile, setFlyerFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [flyerPreview, setFlyerPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPaket();
  }, []);

  const fetchPaket = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('nwh_paket').getFullList({
        sort: '-created_at',
        $autoCancel: false
      });
      setPaketList(records);
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data paket.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (paket = null) => {
    setErrors({});
    setFotoFile(null);
    setFlyerFile(null);
    setFotoPreview(null);
    setFlyerPreview(null);
    
    if (paket) {
      setEditingId(paket.id);
      setFormData({
        nama: paket.nama_paket || paket.nama || '',
        brand: paket.brand || 'NWH',
        kategori: paket.kategori || 'Umrah',
        harga: paket.harga || '',
        durasi_hari: paket.durasi_hari || 9,
        fasilitas: paket.fasilitas || '',
        deskripsi: paket.deskripsi || '',
        status: paket.status || 'active'
      });
      if (paket.foto) setFotoPreview(paket.foto.startsWith('/') ? (import.meta.env.VITE_API_URL || '') + paket.foto : paket.foto);
      if (paket.flyer) setFlyerPreview(paket.flyer.startsWith('/') ? (import.meta.env.VITE_API_URL || '') + paket.flyer : paket.flyer);
    } else {
      setEditingId(null);
      setFormData({
        nama: '',
        brand: 'NWH',
        kategori: 'Umrah',
        harga: '',
        durasi_hari: 9,
        fasilitas: 'Hotel Bintang, Tiket Pesawat, Visa, Pemandu',
        deskripsi: '',
        status: 'active'
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (type === 'foto') {
      setFotoFile(file);
      setFotoPreview(previewUrl);
    } else {
      setFlyerFile(file);
      setFlyerPreview(previewUrl);
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.nama.trim()) tempErrors.nama = 'Nama paket wajib diisi.';
    if (!formData.brand.trim()) tempErrors.brand = 'Brand wajib diisi.';
    if (!formData.kategori.trim()) tempErrors.kategori = 'Kategori wajib diisi.';
    if (!formData.harga || parseFloat(formData.harga) <= 0) tempErrors.harga = 'Harga wajib diisi dan lebih dari 0.';
    if (!formData.durasi_hari || parseInt(formData.durasi_hari) <= 0) tempErrors.durasi_hari = 'Durasi hari wajib diisi.';
    if (!formData.fasilitas.trim()) tempErrors.fasilitas = 'Fasilitas wajib diisi.';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('nama', formData.nama);
      data.append('nama_paket', formData.nama);
      data.append('brand', formData.brand);
      data.append('kategori', formData.kategori);
      data.append('harga', parseFloat(formData.harga));
      data.append('durasi_hari', parseInt(formData.durasi_hari));
      data.append('fasilitas', formData.fasilitas);
      data.append('deskripsi', formData.deskripsi);
      data.append('status', formData.status);

      if (fotoFile) data.append('foto', fotoFile);
      if (flyerFile) data.append('flyer', flyerFile);

      if (editingId) {
        await pb.collection('nwh_paket').update(editingId, data, { $autoCancel: false });
        toast.success('Paket berhasil diperbarui.');
      } else {
        await pb.collection('nwh_paket').create(data, { $autoCancel: false });
        toast.success('Paket baru berhasil ditambahkan.');
      }
      
      handleCloseForm();
      fetchPaket();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Gagal menyimpan paket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (paket) => {
    const newStatus = paket.status === 'active' ? 'suspended' : 'active';
    try {
      await pb.collection('nwh_paket').update(paket.id, {
        status: newStatus
      }, { $autoCancel: false });
      toast.success(`Paket berhasil di-${newStatus === 'active' ? 'aktifkan' : 'suspend'}.`);
      fetchPaket();
    } catch (err) {
      console.error(err);
      toast.error('Gagal memperbarui status paket.');
    }
  };

  const filteredPaket = paketList.filter(p => {
    const query = searchQuery.toLowerCase();
    const namaPaket = (p.nama_paket || p.nama || '').toLowerCase();
    const brand = (p.brand || '').toLowerCase();
    const kategori = (p.kategori || '').toLowerCase();
    return namaPaket.includes(query) || brand.includes(query) || kategori.includes(query);
  });

  const formatRp = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(val || 0);
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Manajemen Paket - Dashboard</title>
      </Helmet>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-[hsl(var(--border))] shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-[hsl(var(--secondary))]">Master Data Paket</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
              Kelola daftar paket ibadah Umrah dan Haji BOM yang akan disinkronisasikan ke halaman landing page.
            </p>
          </div>
          <Button onClick={() => handleOpenForm()} className="bom-btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Tambah Paket Baru
          </Button>
        </div>

        {/* Audit Reminder Alert */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <span className="font-bold">Informasi Audit & Data Historis:</span> Demi menjaga validitas data pendaftaran jamaah terdahulu, paket lama tidak dapat dihapus dari database. Paket yang sudah tidak digunakan hanya boleh dinonaktifkan/ditangguhkan (<span className="font-semibold">Suspend</span>).
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl border border-[hsl(var(--border))] flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Cari berdasarkan nama paket, brand, atau kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-gray-50/50 border-[hsl(var(--border))]"
            />
          </div>
        </div>

        {/* Packages Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white border rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filteredPaket.length === 0 ? (
          <div className="bg-white border rounded-2xl p-16 text-center text-gray-500">
            <Image className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Tidak ada paket ditemukan</p>
            <p className="text-sm text-gray-400 mt-1">Coba sesuaikan kata kunci pencarian Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPaket.map(paket => (
              <div 
                key={paket.id} 
                className={`bg-white rounded-2xl border border-[hsl(var(--border))] shadow-sm overflow-hidden flex flex-col group transition-all duration-300 ${
                  paket.status === 'suspended' ? 'opacity-70 border-dashed bg-gray-50/50' : 'hover:shadow-md'
                }`}
              >
                {/* Photo Header */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {paket.foto ? (
                    <img 
                      src={paket.foto?.startsWith('/') ? (import.meta.env.VITE_API_URL || '') + paket.foto : paket.foto}
                      alt={paket.nama_paket || paket.nama} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <Image className="w-8 h-8 mb-1" />
                      <span className="text-xs">Belum ada foto</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-[hsl(var(--secondary))]/90 backdrop-blur text-[hsl(var(--primary))] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {paket.brand || 'NWH'}
                    </span>
                    <span className="bg-white/95 backdrop-blur text-gray-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {paket.kategori || 'Umrah'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                      paket.status === 'active' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                    }`}>
                      {paket.status === 'active' ? 'Aktif' : 'Suspended'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-[hsl(var(--secondary))] line-clamp-1 mb-1">
                    {paket.nama_paket || paket.nama}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <span>{paket.durasi_hari || 9} Hari</span>
                    <span>•</span>
                    <span className="line-clamp-1">{paket.fasilitas?.split(',')[0]} & others</span>
                  </div>

                  <p className="text-sm text-gray-500 line-clamp-2 mb-5 flex-grow">
                    {paket.deskripsi || 'Tidak ada deskripsi paket.'}
                  </p>

                  <div className="border-t border-gray-100 pt-4 flex justify-between items-end mb-4">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Harga Paket</span>
                      <span className="text-xl font-bold text-[hsl(var(--primary))]">{formatRp(paket.harga)}</span>
                    </div>
                    {paket.flyer && (
                      <a 
                        href={paket.flyer?.startsWith('/') ? (import.meta.env.VITE_API_URL || '') + paket.flyer : paket.flyer} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs text-blue-500 hover:text-blue-600 font-semibold flex items-center gap-1 hover:underline"
                      >
                        <FileText className="w-4 h-4" /> Flyer <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Actions (Update and Suspend/Activate) */}
                  <div className="grid grid-cols-2 gap-3 mt-auto">
                    <Button 
                      variant="outline" 
                      onClick={() => handleOpenForm(paket)}
                      className="border-[hsl(var(--border))] rounded-xl font-semibold flex items-center justify-center gap-2 h-10 hover:bg-gray-50 text-gray-700"
                    >
                      <Edit className="w-4 h-4" /> Edit Paket
                    </Button>
                    <Button 
                      variant="ghost"
                      onClick={() => handleToggleStatus(paket)}
                      className={`rounded-xl font-semibold flex items-center justify-center gap-2 h-10 ${
                        paket.status === 'active' 
                          ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700' 
                          : 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      {paket.status === 'active' ? (
                        <>
                          <Ban className="w-4 h-4" /> Suspend
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" /> Aktifkan
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dialog Form Create / Update */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="max-w-xl bg-white rounded-2xl overflow-y-auto max-h-[90vh] border-none shadow-xl">
            <DialogHeader className="pb-4 border-b border-gray-100">
              <DialogTitle className="text-2xl font-bold text-[hsl(var(--secondary))]">
                {editingId ? 'Edit Paket Ibadah' : 'Tambah Paket Baru'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-5 pt-4">
              <div className="space-y-2">
                <Label htmlFor="nama" className="text-sm font-semibold">Nama Paket</Label>
                <Input
                  id="nama"
                  placeholder="Contoh: Umrah Syawal 1445 H - Paket 9 Hari Bintang 4"
                  value={formData.nama}
                  onChange={(e) => setFormData(prev => ({ ...prev, nama: e.target.value }))}
                  className={errors.nama ? 'border-rose-500' : 'border-gray-200'}
                />
                {errors.nama && <span className="text-xs text-rose-500">{errors.nama}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand" className="text-sm font-semibold">Brand / Label</Label>
                  <Input
                    id="brand"
                    placeholder="Contoh: Bintang 4, Platinum"
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                    className={errors.brand ? 'border-rose-500' : 'border-gray-200'}
                  />
                  {errors.brand && <span className="text-xs text-rose-500">{errors.brand}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kategori" className="text-sm font-semibold">Kategori Paket</Label>
                  <select
                    id="kategori"
                    value={formData.kategori}
                    onChange={(e) => setFormData(prev => ({ ...prev, kategori: e.target.value }))}
                    className="flex h-10 w-full rounded-md border border-gray-200 bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="Umrah">Umrah</option>
                    <option value="Haji">Haji</option>
                    <option value="Halal Tour">Halal Tour</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="harga" className="text-sm font-semibold">Harga Paket (Rupiah)</Label>
                  <Input
                    id="harga"
                    type="number"
                    placeholder="Contoh: 31500000"
                    value={formData.harga}
                    onChange={(e) => setFormData(prev => ({ ...prev, harga: e.target.value }))}
                    className={errors.harga ? 'border-rose-500' : 'border-gray-200'}
                  />
                  {errors.harga && <span className="text-xs text-rose-500">{errors.harga}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="durasi_hari" className="text-sm font-semibold">Durasi Perjalanan (Hari)</Label>
                  <Input
                    id="durasi_hari"
                    type="number"
                    placeholder="Contoh: 9"
                    value={formData.durasi_hari}
                    onChange={(e) => setFormData(prev => ({ ...prev, durasi_hari: e.target.value }))}
                    className={errors.durasi_hari ? 'border-rose-500' : 'border-gray-200'}
                  />
                  {errors.durasi_hari && <span className="text-xs text-rose-500">{errors.durasi_hari}</span>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fasilitas" className="text-sm font-semibold">Fasilitas Utama (Pisahkan dengan koma)</Label>
                <Input
                  id="fasilitas"
                  placeholder="Hotel Bintang 4, Tiket Saudia Airlines PP, Handling, Visa Umrah"
                  value={formData.fasilitas}
                  onChange={(e) => setFormData(prev => ({ ...prev, fasilitas: e.target.value }))}
                  className={errors.fasilitas ? 'border-rose-500' : 'border-gray-200'}
                />
                {errors.fasilitas && <span className="text-xs text-rose-500">{errors.fasilitas}</span>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="deskripsi" className="text-sm font-semibold">Deskripsi / Detail Paket</Label>
                <Textarea
                  id="deskripsi"
                  placeholder="Berikan info rute perjalanan, rincian hotel di Madinah/Makkah, dll..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData(prev => ({ ...prev, deskripsi: e.target.value }))}
                  className="border-gray-200 min-h-24"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Foto Cover Paket</Label>
                  <div className="relative border border-dashed border-gray-200 rounded-xl p-3 flex flex-col items-center justify-center min-h-[100px] hover:bg-gray-50 transition-colors">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileChange(e, 'foto')} 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {fotoPreview ? (
                      <div className="w-full flex items-center gap-2">
                        <img src={fotoPreview} alt="Preview" className="w-12 h-12 rounded object-cover border" />
                        <span className="text-xs text-gray-500 line-clamp-1">Ganti foto cover</span>
                      </div>
                    ) : (
                      <>
                        <Image className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-[10px] text-gray-400">Pilih gambar cover (Max 5MB)</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Flyer / Brosur Detail</Label>
                  <div className="relative border border-dashed border-gray-200 rounded-xl p-3 flex flex-col items-center justify-center min-h-[100px] hover:bg-gray-50 transition-colors">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileChange(e, 'flyer')} 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {flyerPreview ? (
                      <div className="w-full flex items-center gap-2">
                        <img src={flyerPreview} alt="Preview" className="w-12 h-12 rounded object-cover border" />
                        <span className="text-xs text-gray-500 line-clamp-1">Ganti flyer brosur</span>
                      </div>
                    ) : (
                      <>
                        <FileText className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-[10px] text-gray-400">Pilih flyer detail (Max 5MB)</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-semibold">Status Ketersediaan</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="flex h-10 w-full rounded-md border border-gray-200 bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="active">Active (Tampil di Landing Page)</option>
                  <option value="suspended">Suspended (Tidak Tampil di Landing Page)</option>
                </select>
              </div>

              <DialogFooter className="pt-4 border-t border-gray-100 flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCloseForm} 
                  disabled={submitting}
                  className="rounded-xl border-gray-200 hover:bg-gray-50"
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  disabled={submitting}
                  className="bom-btn-primary rounded-xl"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Paket'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
     </AdminLayout>
  );
};

export default ManajemenPaketPage;
