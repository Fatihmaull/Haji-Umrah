import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Search, FileText, CheckSquare, MessageCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';
import { getAdminContactLinkForJamaah } from '@/lib/whatsappService.js';

const formatRp = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

const MonitoringKesiapanJamaahPage = () => {
  const [jamaahList, setJamaahList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  
  // KPI Stats
  const [stats, setStats] = useState({ total: 0, count: 0, dicairkan: 0, dicairkanCount: 0, pending: 0, pendingCount: 0 });

  const [selectedJamaah, setSelectedJamaah] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [healthData, setHealthData] = useState({});
  const [dokumenList, setDokumenList] = useState([]);
  const [pembayaranList, setPembayaranList] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [waLink, setWaLink] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Jamaah List
      const records = await pb.collection('nwh_jamaah').getFullList({ sort: '-created', $autoCancel: false });
      setJamaahList(records);

      // 2. Fetch Komisi Stats for the KPI Cards
      const komisi = await pb.collection('nwh_komisi').getFullList({ $autoCancel: false });
      const calcStats = komisi.reduce((acc, item) => {
        const nominal = item.nominal_komisi || 0;
        acc.total += nominal;
        acc.count += 1;
        
        if (item.status_pencairan === 'Dicairkan') {
          acc.dicairkan += nominal;
          acc.dicairkanCount += 1;
        } else {
          acc.pending += nominal;
          acc.pendingCount += 1;
        }
        return acc;
      }, { total: 0, count: 0, dicairkan: 0, dicairkanCount: 0, pending: 0, pendingCount: 0 });
      setStats(calcStats);

    } catch (err) {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const openModal = async (jamaah) => {
    setSelectedJamaah(jamaah);
    setUploadFile(null);
    setHealthData({
      kondisi_fisik: 'Baik', kondisi_psikis: 'Baik', riwayat_penyakit: '',
      alergi: '', mobilitas: '', obat_obatan: '', vaksinasi: '', catatan_tambahan: ''
    });
    setDokumenList([]);
    setPembayaranList([]);
    
    // Generate WA Link
    const link = await getAdminContactLinkForJamaah(jamaah.nama);
    setWaLink(link);

    try {
      // Fetch Health
      const health = await pb.collection('nwh_jamaah_kesehatan').getFirstListItem(`jamaah_id="${jamaah.id}"`, { $autoCancel: false }).catch(() => null);
      if (health) setHealthData(health);
      
      // Fetch Docs
      const docs = await pb.collection('nwh_jamaah_dokumen').getFullList({ filter: `jamaah_id="${jamaah.id}"`, $autoCancel: false }).catch(() => []);
      setDokumenList(docs);

      // Fetch Payments
      const payments = await pb.collection('nwh_pembayaran').getFullList({ filter: `jamaah_id="${jamaah.id}"`, $autoCancel: false }).catch(() => []);
      setPembayaranList(payments);

    } catch (e) {
      console.error(e);
    }
    setIsModalOpen(true);
  };

  const handleHealthSave = async () => {
    setIsSaving(true);
    try {
      if (healthData.id) {
        await pb.collection('nwh_jamaah_kesehatan').update(healthData.id, healthData, { $autoCancel: false });
      } else {
        await pb.collection('nwh_jamaah_kesehatan').create({ ...healthData, jamaah_id: selectedJamaah.id }, { $autoCancel: false });
      }
      
      // Dummy logic to update readiness
      await pb.collection('nwh_jamaah').update(selectedJamaah.id, { status_kesiapan: 100 }, { $autoCancel: false });
      
      toast.success('Data kesehatan tersimpan');
      fetchDashboardData();
    } catch (e) {
      toast.error('Gagal menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return toast.error('Pilih file terlebih dahulu');
    if (uploadFile.size > 5 * 1024 * 1024) return toast.error('Ukuran file maksimal 5MB');
    
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('jamaah_id', selectedJamaah.id);
      formData.append('tipe_dokumen', 'Formulir Kesehatan');
      formData.append('file', uploadFile);
      formData.append('status', 'Pending Review');
      
      await pb.collection('nwh_jamaah_dokumen').create(formData, { $autoCancel: false });
      await pb.collection('nwh_jamaah').update(selectedJamaah.id, { status_kesiapan: 50 }, { $autoCancel: false });
      
      toast.success('Dokumen berhasil diupload');
      setUploadFile(null);
      const docs = await pb.collection('nwh_jamaah_dokumen').getFullList({ filter: `jamaah_id="${selectedJamaah.id}"`, $autoCancel: false });
      setDokumenList(docs);
      fetchDashboardData();
    } catch (e) {
      toast.error('Gagal upload dokumen');
    } finally {
      setIsSaving(false);
    }
  };

  const filtered = jamaahList.filter(j => {
    if (search && !j.nama.toLowerCase().includes(search.toLowerCase()) && !j.nup.includes(search)) return false;
    if (filter === 'Semua') return true;
    const progress = j.status_kesiapan || 0;
    if (filter === 'Belum Mulai' && progress === 0) return true;
    if (filter === 'Dalam Proses' && progress > 0 && progress < 100) return true;
    if (filter === 'Siap Berangkat' && progress === 100) return true;
    return false;
  });

  const docStatus = dokumenList.length > 0 ? (dokumenList.some(d => d.status === 'Rejected') ? 'Kurang' : 'Lengkap') : 'Pending';
  const payStatus = pembayaranList.length > 0 ? (pembayaranList.some(p => p.status === 'Lunas') ? 'Lunas' : 'Cicilan') : 'Pending';
  const healStatus = healthData.id ? (healthData.kondisi_fisik === 'Kurang' ? 'Kurang' : 'Sehat') : 'Pending';
  const totalScore = selectedJamaah?.status_kesiapan || 0;
  const scoreColor = totalScore > 75 ? 'text-green-600' : totalScore >= 50 ? 'text-orange-500' : 'text-red-500';

  return (
    <AdminLayout>
      <Helmet><title>Monitoring Kesiapan Jamaah</title></Helmet>
      <div className="mb-6"><h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Monitoring Kesiapan Jamaah & Komisi</h1></div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        <div className="kpi-card-gold flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Total Komisi</h3>
            <div className="text-[24px] text-white">💰</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{formatRp(stats.total)}</p>
            <p className="kpi-subtitle mt-2">Semua Transaksi</p>
            <p className="kpi-text mt-0.5">{stats.count} Transaksi</p>
          </div>
        </div>

        <div className="kpi-card-blue flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Sudah Dicairkan</h3>
            <div className="text-[24px] text-white">✅</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{formatRp(stats.dicairkan)}</p>
            <p className="kpi-subtitle mt-2">Terbayar</p>
            <p className="kpi-text mt-0.5">{stats.dicairkanCount} Transaksi</p>
          </div>
        </div>

        <div className="kpi-card-orange flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Belum Dicairkan</h3>
            <div className="text-[24px] text-white">⏳</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{formatRp(stats.pending)}</p>
            <p className="kpi-subtitle mt-2">Siap Cairkan</p>
            <p className="kpi-text mt-0.5">{stats.pendingCount} Transaksi</p>
          </div>
        </div>

      </div>

      <div className="admin-card p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input className="pl-10" placeholder="Cari NUP atau Nama..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter Kesiapan" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Kesiapan</SelectItem>
              <SelectItem value="Belum Mulai">Belum Mulai (0%)</SelectItem>
              <SelectItem value="Dalam Proses">Dalam Proses (1-99%)</SelectItem>
              <SelectItem value="Siap Berangkat">Siap Berangkat (100%)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto rounded-[var(--radius-md)] border">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>NUP</TableHead>
                <TableHead>Nama Jamaah</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead>Status Kesiapan</TableHead>
                <TableHead className="text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filtered.length > 0 ? filtered.map(j => {
                const p = j.status_kesiapan || 0;
                return (
                  <TableRow key={j.id}>
                    <TableCell className="font-mono text-sm">{j.nup}</TableCell>
                    <TableCell className="font-medium">{j.nama}</TableCell>
                    <TableCell>{j.paket}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Progress value={p} className="h-2 flex-1" />
                        <span className="text-xs font-medium w-8 text-right">{p}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button size="sm" variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => openModal(j)}>
                        <CheckSquare className="w-4 h-4 mr-2" /> Kelola Detail
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Tidak ada data.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[var(--radius-lg)]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">Kesiapan: {selectedJamaah?.nama}</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="info" className="mt-4">
            <TabsList className="grid grid-cols-4 bg-gray-100/50 p-1 rounded-xl">
              <TabsTrigger value="info" className="rounded-lg">Informasi</TabsTrigger>
              <TabsTrigger value="upload" className="rounded-lg">Upload Formulir</TabsTrigger>
              <TabsTrigger value="kesehatan" className="rounded-lg">Kesehatan</TabsTrigger>
              <TabsTrigger value="detail" className="rounded-lg">Detail Kesiapan</TabsTrigger>
            </TabsList>
            
            <TabsContent value="info" className="p-4 border rounded-[var(--radius-md)] mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-gray-500 text-sm">NUP</span><p className="font-medium">{selectedJamaah?.nup}</p></div>
                <div><span className="text-gray-500 text-sm">Nama</span><p className="font-medium">{selectedJamaah?.nama}</p></div>
                <div><span className="text-gray-500 text-sm">Telepon</span><p className="font-medium">{selectedJamaah?.telepon}</p></div>
                <div><span className="text-gray-500 text-sm">Paket</span><p className="font-medium">{selectedJamaah?.paket}</p></div>
                <div className="col-span-2">
                  <span className="text-gray-500 text-sm">Status Kesiapan Total</span>
                  <div className="flex items-center gap-3 mt-1">
                    <Progress value={selectedJamaah?.status_kesiapan || 0} className="h-3 flex-1" />
                    <span className="font-bold">{selectedJamaah?.status_kesiapan || 0}%</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="upload" className="mt-4">
              
              <div className="kpi-card-purple flex flex-col items-center justify-center text-center cursor-pointer mb-4 min-h-[200px] relative overflow-hidden">
                <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={e => setUploadFile(e.target.files[0])} accept=".pdf,.jpg,.png,.doc,.docx" />
                <div className="text-[48px] text-white mb-4">📁</div>
                <h3 className="kpi-title !text-[18px] mb-2">Drag & Drop atau Klik untuk Upload</h3>
                <p className="kpi-subtitle mb-4">Pilih file dokumen kesehatan</p>
                <p className="kpi-text !text-[12px]">Format: PDF, JPG, PNG (Max 5MB)</p>
              </div>
              
              {uploadFile && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-500"/> 
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{uploadFile.name}</p>
                      <p className="text-xs text-gray-500">{(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                </div>
              )}
              
              <Button onClick={handleUpload} disabled={!uploadFile || isSaving} className="w-full bom-btn-success text-base py-6">
                Upload Formulir Kesehatan
              </Button>
            </TabsContent>

            <TabsContent value="kesehatan" className="p-4 border rounded-[var(--radius-md)] mt-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-1 block">Kondisi Fisik</Label>
                    <Select value={healthData.kondisi_fisik} onValueChange={v => setHealthData({...healthData, kondisi_fisik: v})}>
                      <SelectTrigger><SelectValue/></SelectTrigger>
                      <SelectContent><SelectItem value="Sangat Baik">Sangat Baik</SelectItem><SelectItem value="Baik">Baik</SelectItem><SelectItem value="Cukup">Cukup</SelectItem><SelectItem value="Kurang">Kurang</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1 block">Kondisi Psikis</Label>
                    <Select value={healthData.kondisi_psikis} onValueChange={v => setHealthData({...healthData, kondisi_psikis: v})}>
                      <SelectTrigger><SelectValue/></SelectTrigger>
                      <SelectContent><SelectItem value="Sangat Baik">Sangat Baik</SelectItem><SelectItem value="Baik">Baik</SelectItem><SelectItem value="Cukup">Cukup</SelectItem><SelectItem value="Kurang">Kurang</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label className="mb-1 block">Riwayat Penyakit (Bila Ada)</Label><Textarea value={healthData.riwayat_penyakit} onChange={e=>setHealthData({...healthData, riwayat_penyakit: e.target.value})} className="bom-input min-h-[80px]"/></div>
                <div><Label className="mb-1 block">Alergi (Makanan/Obat)</Label><Input value={healthData.alergi} onChange={e=>setHealthData({...healthData, alergi: e.target.value})} className="bom-input"/></div>
                <Button onClick={handleHealthSave} disabled={isSaving} className="w-full mt-4 bom-btn-primary">Simpan Data Kesehatan</Button>
              </div>
            </TabsContent>
            
            <TabsContent value="detail" className="mt-4">
              <div className="bg-white rounded-[var(--radius-md)] border overflow-hidden">
                <Table className="table-zebra">
                  <TableHeader>
                    <TableRow>
                      <TableHead>JAMAAH</TableHead>
                      <TableHead>SCORE TOTAL</TableHead>
                      <TableHead>DOKUMEN</TableHead>
                      <TableHead>PEMBAYARAN</TableHead>
                      <TableHead>KESEHATAN</TableHead>
                      <TableHead>STATUS ISU</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="font-semibold">{selectedJamaah?.nama}</div>
                        <div className="text-xs text-gray-500">{selectedJamaah?.paket}</div>
                      </TableCell>
                      <TableCell>
                        <span className={`text-xl font-bold ${scoreColor}`}>{totalScore}%</span>
                      </TableCell>
                      <TableCell>
                        <span className={`badge-${docStatus === 'Lengkap' ? 'success' : docStatus === 'Pending' ? 'warning' : 'danger'}`}>
                          {docStatus}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`badge-${payStatus === 'Lunas' ? 'success' : 'warning'}`}>
                          {payStatus}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`badge-${healStatus === 'Sehat' ? 'success' : healStatus === 'Pending' ? 'warning' : 'danger'}`}>
                          {healStatus}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          {totalScore < 100 ? <AlertCircle className="w-3 h-3 text-orange-500"/> : <CheckSquare className="w-3 h-3 text-green-500"/>}
                          {totalScore === 100 ? 'Siap Berangkat' : 'Lengkapi Dokumen'}
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              
              <div className="flex gap-3 justify-end mt-6">
                <Button variant="outline" className="border-yellow-400 text-yellow-700 hover:bg-yellow-50">Edit Status</Button>
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="bom-btn-success !px-4 !py-2 !rounded-md">
                  <MessageCircle className="w-4 h-4 mr-2" /> Hubungi WhatsApp
                </a>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default MonitoringKesiapanJamaahPage;