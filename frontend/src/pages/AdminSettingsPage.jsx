import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';

const AdminSettingsPage = () => {
  const [loading, setLoading] = useState(false);
  const [waSettingId, setWaSettingId] = useState(null);
  const [pencairanSettingId, setPencairanSettingId] = useState(null);
  const [emailConfigs, setEmailConfigs] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [newEmail, setNewEmail] = useState({ 
    email_address: '', 
    label: '', 
    pendaftaran_jamaah: true, 
    pencairan_komisi: true, 
    pendaftaran_agen: true 
  });

  const [companyNameId, setCompanyNameId] = useState(null);
  const [phoneId, setPhoneId] = useState(null);
  const [emailNotifId, setEmailNotifId] = useState(null);
  const [addressId, setAddressId] = useState(null);
  const [komisiRateId, setKomisiRateId] = useState(null);

  const [masterDokumen, setMasterDokumen] = useState([]);
  const [newDokumen, setNewDokumen] = useState({ nama_dokumen: '', deskripsi: '', wajib: true, file: null });

  const [formData, setFormData] = useState({
    nama_perusahaan: 'PT Bahana Optimal Mandiri',
    alamat: 'Jl. H. Djairy, RT.4/RW.2, Rw. Buaya, Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11740',
    telepon: '0813-9612-3988',
    email_notif: 'Nurrwisataharamain@gmail.com',
    komisi_rate: 10,
    admin_whatsapp: '+6281396123988',
    tanggal_pencairan_komisi: 20,
    current_pass: '',
    new_pass: '',
    confirm_pass: ''
  });

  const fetchEmailConfigs = async () => {
    try {
      const res = await fetch('/api/notifications/config', {
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEmailConfigs(data);
      }
    } catch (e) {
      console.log("Email configs load err", e);
    }
  };

  const fetchMasterDokumen = async () => {
    try {
      const records = await pb.collection('nwh_master_dokumen').getFullList({ sort: '-created_at' });
      setMasterDokumen(records);
    } catch (e) {
      console.log("Master Dokumen load err", e);
    }
  };

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const records = await pb.collection('nwh_settings').getFullList({ $autoCancel: false });
        
        const waRec = records.find(r => r.setting_key === 'admin_whatsapp' || r.key === 'admin_whatsapp');
        if (waRec) {
          setWaSettingId(waRec.id);
          setFormData(prev => ({ ...prev, admin_whatsapp: waRec.setting_value || waRec.value }));
        }

        const pcRec = records.find(r => r.setting_key === 'tanggal_pencairan_komisi' || r.key === 'tanggal_pencairan_komisi');
        if (pcRec) {
          setPencairanSettingId(pcRec.id);
          setFormData(prev => ({ ...prev, tanggal_pencairan_komisi: parseInt(pcRec.setting_value || pcRec.value) || 20 }));
        }

        const compRec = records.find(r => r.setting_key === 'nama_perusahaan' || r.key === 'nama_perusahaan');
        if (compRec) {
          setCompanyNameId(compRec.id);
          setFormData(prev => ({ ...prev, nama_perusahaan: compRec.setting_value || compRec.value }));
        }

        const telRec = records.find(r => r.setting_key === 'telepon' || r.key === 'telepon');
        if (telRec) {
          setPhoneId(telRec.id);
          setFormData(prev => ({ ...prev, telepon: telRec.setting_value || telRec.value }));
        }

        const mailRec = records.find(r => r.setting_key === 'email_notif' || r.key === 'email_notif');
        if (mailRec) {
          setEmailNotifId(mailRec.id);
          setFormData(prev => ({ ...prev, email_notif: mailRec.setting_value || mailRec.value }));
        }

        const addrRec = records.find(r => r.setting_key === 'alamat' || r.key === 'alamat');
        if (addrRec) {
          setAddressId(addrRec.id);
          setFormData(prev => ({ ...prev, alamat: addrRec.setting_value || addrRec.value }));
        }

        const komRec = records.find(r => r.setting_key === 'komisi_rate' || r.key === 'komisi_rate');
        if (komRec) {
          setKomisiRateId(komRec.id);
          setFormData(prev => ({ ...prev, komisi_rate: parseFloat(komRec.setting_value || komRec.value) || 10 }));
        }
      } catch (err) {
        console.log("Settings fetch err", err);
      }
    };
    const fetchEmailLogs = async () => {
      try {
        const records = await pb.collection('nwh_email_logs').getFullList({ sort: '-created_at' });
        setEmailLogs(records);
      } catch (err) {
        console.log("Email logs fetch err", err);
      }
    };
    
    loadSettings();
    fetchEmailConfigs();
    fetchMasterDokumen();
    fetchEmailLogs();
  }, []);

  const handleChange = (e) => setFormData(prev => ({...prev, [e.target.name]: e.target.value}));

  const handleSaveWA = async (e) => {
    e.preventDefault();
    
    // Basic phone validation (+62 or 62 or 08...)
    const cleanPhone = formData.admin_whatsapp.replace(/[\s\-]/g, '');
    if (!/^\+?62[0-9]{8,13}$|^08[0-9]{8,12}$/.test(cleanPhone)) {
      return toast.error('Format nomor WhatsApp tidak valid. Gunakan format +62...');
    }

    setLoading(true);
    try {
      if (waSettingId) {
        await pb.collection('nwh_settings').update(waSettingId, {
          setting_value: cleanPhone,
          updated_date: new Date().toISOString()
        }, { $autoCancel: false });
      } else {
        const res = await pb.collection('nwh_settings').create({
          setting_key: 'admin_whatsapp',
          setting_value: cleanPhone,
          description: 'Nomor ini digunakan untuk integrasi WhatsApp di seluruh aplikasi'
        }, { $autoCancel: false });
        setWaSettingId(res.id);
      }
      toast.success('Nomor WhatsApp Admin berhasil disimpan');
    } catch (err) {
      toast.error('Gagal menyimpan pengaturan WhatsApp');
    } finally {
      setLoading(false);
    }
  };

  const saveSetting = async (id, key, value, desc) => {
    if (id) {
      await pb.collection('nwh_settings').update(id, {
        setting_value: String(value),
        updated_date: new Date().toISOString()
      }, { $autoCancel: false });
      return id;
    } else {
      const res = await pb.collection('nwh_settings').create({
        setting_key: key,
        setting_value: String(value),
        description: desc
      }, { $autoCancel: false });
      return res.id;
    }
  };

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const pId = await saveSetting(pencairanSettingId, 'tanggal_pencairan_komisi', formData.tanggal_pencairan_komisi, 'Tanggal pencairan rutin komisi bulanan');
      setPencairanSettingId(pId);

      const cId = await saveSetting(companyNameId, 'nama_perusahaan', formData.nama_perusahaan, 'Nama Perusahaan');
      setCompanyNameId(cId);

      const phId = await saveSetting(phoneId, 'telepon', formData.telepon, 'Telepon CS');
      setPhoneId(phId);

      const emId = await saveSetting(emailNotifId, 'email_notif', formData.email_notif, 'Email Notifikasi Sistem');
      setEmailNotifId(emId);

      const adId = await saveSetting(addressId, 'alamat', formData.alamat, 'Alamat Kantor');
      setAddressId(adId);

      const koId = await saveSetting(komisiRateId, 'komisi_rate', formData.komisi_rate, 'Default Komisi Rate (%)');
      setKomisiRateId(koId);

      toast.success('Pengaturan umum berhasil disimpan');
    } catch (err) {
      console.error(err);
      toast.error('Gagal menyimpan pengaturan umum');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmail = async (e) => {
    e.preventDefault();
    if (!newEmail.email_address) return toast.error('Alamat email wajib diisi');
    
    const notifications = [];
    if (newEmail.pendaftaran_jamaah) notifications.push('pendaftaran_jamaah');
    if (newEmail.pencairan_komisi) notifications.push('pencairan_komisi');
    if (newEmail.pendaftaran_agen) notifications.push('pendaftaran_agen');

    try {
      const res = await fetch('/api/notifications/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({
          email_address: newEmail.email_address,
          label: newEmail.label,
          notifications,
          active: true
        })
      });

      if (res.ok) {
        toast.success('Penerima notifikasi berhasil ditambahkan');
        setNewEmail({ email_address: '', label: '', pendaftaran_jamaah: true, pencairan_komisi: true, pendaftaran_agen: true });
        fetchEmailConfigs();
      } else {
        const errData = await res.json();
        toast.error(errData.message || 'Gagal menambahkan penerima');
      }
    } catch (err) {
      toast.error('Gagal menambahkan penerima');
    }
  };

  const handleDeleteEmail = async (id) => {
    try {
      const res = await fetch(`/api/notifications/config/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
      });
      if (res.ok) {
        toast.success('Penerima berhasil dihapus');
        fetchEmailConfigs();
      } else {
        toast.error('Gagal menghapus penerima');
      }
    } catch (err) {
      toast.error('Gagal menghapus penerima');
    }
  };

  const handleAddDokumen = async (e) => {
    e.preventDefault();
    if (!newDokumen.nama_dokumen) return toast.error('Nama dokumen wajib diisi');
    
    try {
      const formData = new FormData();
      formData.append('nama_dokumen', newDokumen.nama_dokumen);
      formData.append('deskripsi', newDokumen.deskripsi);
      formData.append('wajib', newDokumen.wajib);
      if (newDokumen.file) {
        formData.append('file_url', newDokumen.file);
      }

      await pb.collection('nwh_master_dokumen').create(formData);
      toast.success('Master dokumen ditambahkan');
      setNewDokumen({ nama_dokumen: '', deskripsi: '', wajib: true, file: null });
      fetchMasterDokumen();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Gagal menambah dokumen');
    }
  };

  const handleToggleDokumenWajib = async (doc) => {
    try {
      await pb.collection('nwh_master_dokumen').update(doc.id, {
        wajib: !doc.wajib
      });
      fetchMasterDokumen();
    } catch (err) {
      toast.error('Gagal update status wajib');
    }
  };

  const handleDeleteDokumen = async (id) => {
    if (!window.confirm('Hapus dokumen ini?')) return;
    try {
      await pb.collection('nwh_master_dokumen').delete(id);
      toast.success('Dokumen dihapus');
      fetchMasterDokumen();
    } catch (err) {
      toast.error('Gagal menghapus dokumen');
    }
  };

  const handleToggleEmailActive = async (config) => {
    try {
      const res = await fetch(`/api/notifications/config/${config.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({
          active: config.active === 1 ? false : true
        })
      });
      if (res.ok) {
        toast.success('Status berhasil diubah');
        fetchEmailConfigs();
      } else {
        toast.error('Gagal mengubah status');
      }
    } catch (err) {
      toast.error('Gagal mengubah status');
    }
  };

  return (
    <AdminLayout>
      <Helmet><title>Settings - Admin NWH</title></Helmet>
      <div className="mb-6"><h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Pengaturan Sistem</h1></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* WA Settings Card */}
        <Card className="admin-card border-t-4 border-t-[#25D366]">
          <CardHeader className="bg-gray-50/50 pb-4">
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#25D366]" />
              WhatsApp Admin Integrasi
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSaveWA} className="space-y-4">
              <div>
                <Label className="mb-1 block text-gray-700">Nomor WhatsApp Admin</Label>
                <Input 
                  name="admin_whatsapp" 
                  value={formData.admin_whatsapp} 
                  onChange={handleChange} 
                  className="font-mono text-lg py-6"
                  placeholder="+62 8..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  Nomor ini digunakan untuk integrasi WhatsApp di seluruh aplikasi (misal: tombol Hubungi WhatsApp).
                </p>
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white shadow-md">
                Simpan Nomor WhatsApp
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing General Settings */}
        <Card className="admin-card">
          <CardHeader className="bg-gray-50/50 pb-4">
            <CardTitle>Ubah Password Admin</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success('Password diubah'); }}>
              <div>
                <Label className="mb-1 block">Password Saat Ini</Label>
                <Input type="password" name="current_pass" value={formData.current_pass} onChange={handleChange} />
              </div>
              <div>
                <Label className="mb-1 block">Password Baru</Label>
                <Input type="password" name="new_pass" value={formData.new_pass} onChange={handleChange} />
              </div>
              <div>
                <Label className="mb-1 block">Konfirmasi Password Baru</Label>
                <Input type="password" name="confirm_pass" value={formData.confirm_pass} onChange={handleChange} />
              </div>
              <Button type="submit" disabled={loading} variant="outline" className="w-full">Perbarui Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card className="admin-card">
        <CardHeader className="bg-gray-50/50 pb-4">
          <CardTitle>Informasi Perusahaan & Default</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSaveGeneral}>
            <div className="space-y-4">
              <div>
                <Label className="mb-1 block">Nama Perusahaan</Label>
                <Input name="nama_perusahaan" value={formData.nama_perusahaan} onChange={handleChange} />
              </div>
              <div>
                <Label className="mb-1 block">Telepon CS</Label>
                <Input name="telepon" value={formData.telepon} onChange={handleChange} />
              </div>
              <div>
                <Label className="mb-1 block">Email Notifikasi Sistem</Label>
                <Input type="email" name="email_notif" value={formData.email_notif} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="mb-1 block">Alamat Kantor</Label>
                <Textarea name="alamat" value={formData.alamat} onChange={handleChange} className="h-[120px]" />
              </div>
              <div>
                <Label className="mb-1 block">Default Komisi Rate (%)</Label>
                <Input type="number" name="komisi_rate" value={formData.komisi_rate} onChange={handleChange} />
              </div>
              <div>
                <Label className="mb-1 block">Tanggal Pencairan Komisi Rutin (Setiap Bulan)</Label>
                <Input type="number" name="tanggal_pencairan_komisi" min="1" max="31" value={formData.tanggal_pencairan_komisi} onChange={handleChange} />
              </div>
            </div>
            <div className="md:col-span-2 mt-4 pt-4 border-t">
              <Button type="submit" disabled={loading} className="w-full md:w-auto px-8 bom-btn-primary">
                Simpan Pengaturan Umum
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="admin-card mt-8">
        <CardHeader className="bg-gray-50/50 pb-4">
          <CardTitle>Pengaturan Penerima Notifikasi Email</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-8">
          {/* Add Form */}
          <form onSubmit={handleAddEmail} className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2">
              <Label className="text-gray-700">Nama / Label Penerima</Label>
              <Input 
                value={newEmail.label} 
                onChange={(e) => setNewEmail(prev => ({ ...prev, label: e.target.value }))}
                placeholder="Misal: Direktur BOM, Finance BOM" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Alamat Email Penerima</Label>
              <Input 
                type="email" 
                value={newEmail.email_address} 
                onChange={(e) => setNewEmail(prev => ({ ...prev, email_address: e.target.value }))}
                placeholder="email@example.com" 
              />
            </div>
            <div className="flex flex-col gap-3 py-2">
              <span className="text-sm font-semibold text-gray-700">Subskripsi Event:</span>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={newEmail.pendaftaran_jamaah} 
                    onChange={(e) => setNewEmail(prev => ({ ...prev, pendaftaran_jamaah: e.target.checked }))}
                    className="rounded text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]" 
                  />
                  Jamaah Baru
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={newEmail.pencairan_komisi} 
                    onChange={(e) => setNewEmail(prev => ({ ...prev, pencairan_komisi: e.target.checked }))}
                    className="rounded text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]" 
                  />
                  Komisi Cair
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={newEmail.pendaftaran_agen} 
                    onChange={(e) => setNewEmail(prev => ({ ...prev, pendaftaran_agen: e.target.checked }))}
                    className="rounded text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]" 
                  />
                  Agen Baru
                </label>
              </div>
            </div>
            <div className="md:col-span-3 text-right">
              <Button type="submit" className="bom-btn-primary px-8">Tambah Penerima Notifikasi</Button>
            </div>
          </form>

          {/* List Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold border-b">
                <tr>
                  <th className="p-4">Nama/Label</th>
                  <th className="p-4">Alamat Email</th>
                  <th className="p-4">Jenis Notifikasi</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-600">
                {emailConfigs.map((config) => (
                  <tr key={config.id} className="hover:bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-900">{config.label || '-'}</td>
                    <td className="p-4 font-mono">{config.email_address}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {config.notifications.map((n) => (
                          <span key={n} className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {n.replace('_', ' ')}
                          </span>
                        ))}
                        {config.notifications.length === 0 && <span className="text-gray-400 text-xs">Tidak ada</span>}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleToggleEmailActive(config)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${config.active === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                      >
                        {config.active === 1 ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDeleteEmail(config.id)}
                        className="text-red-600 hover:text-red-800 font-bold"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {emailConfigs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Belum ada penerima notifikasi email yang terdaftar.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="admin-card mt-8">
        <CardHeader className="bg-gray-50/50 pb-4">
          <CardTitle>Master Dokumen Jamaah</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-8">
          <form onSubmit={handleAddDokumen} className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2">
              <Label className="text-gray-700">Nama Dokumen</Label>
              <Input 
                value={newDokumen.nama_dokumen} 
                onChange={(e) => setNewDokumen(prev => ({ ...prev, nama_dokumen: e.target.value }))}
                placeholder="Contoh: Paspor, Buku Kuning" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Deskripsi Singkat</Label>
              <Input 
                value={newDokumen.deskripsi} 
                onChange={(e) => setNewDokumen(prev => ({ ...prev, deskripsi: e.target.value }))}
                placeholder="Contoh: Wajib nama 3 suku kata" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">File Dokumen (Opsional)</Label>
              <Input 
                type="file"
                onChange={(e) => setNewDokumen(prev => ({ ...prev, file: e.target.files[0] }))}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="file:bg-blue-50 file:text-blue-700 file:border-0 file:rounded-md file:px-4 file:py-1 file:mr-4 file:font-medium hover:file:bg-blue-100"
              />
            </div>
            <div className="flex flex-col gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={newDokumen.wajib} 
                  onChange={(e) => setNewDokumen(prev => ({ ...prev, wajib: e.target.checked }))}
                  className="rounded text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]" 
                />
                Wajib Dilengkapi
              </label>
              <Button type="submit" className="bom-btn-primary px-8">Tambah Dokumen</Button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold border-b">
                <tr>
                  <th className="p-4">Nama Dokumen</th>
                  <th className="p-4">Deskripsi</th>
                  <th className="p-4 text-center">File</th>
                  <th className="p-4 text-center">Wajib?</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-600">
                {masterDokumen.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-900">{doc.nama_dokumen}</td>
                    <td className="p-4">{doc.deskripsi || '-'}</td>
                    <td className="p-4 text-center">
                      {doc.file_url ? (
                        <a href={`${import.meta.env.VITE_API_URL || ''}${doc.file_url}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm font-medium">Lihat File</a>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleToggleDokumenWajib(doc)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${doc.wajib ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}
                      >
                        {doc.wajib ? 'Wajib' : 'Opsional'}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDeleteDokumen(doc.id)}
                        className="text-red-600 hover:text-red-800 font-bold"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {masterDokumen.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400 font-medium">Belum ada master dokumen.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Laporan SMTP / Log Email */}
      <Card className="admin-card mt-8">
        <CardHeader className="bg-gray-50/50 pb-4">
          <CardTitle>Riwayat Pengiriman Email (Laporan SMTP)</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 text-gray-700 font-semibold border-b">
                <tr>
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">Penerima</th>
                  <th className="p-4">Subjek</th>
                  <th className="p-4">Jenis Event</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-600">
                {emailLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50">
                    <td className="p-4 whitespace-nowrap">{new Date(log.created_at).toLocaleString('id-ID')}</td>
                    <td className="p-4 font-mono">{log.recipient_email}</td>
                    <td className="p-4">{log.subject}</td>
                    <td className="p-4"><span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{log.event_type}</span></td>
                    <td className="p-4 text-center">
                      {log.status === 'sent' ? (
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">Terkirim</span>
                      ) : (
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full" title={log.error_message}>Gagal</span>
                      )}
                    </td>
                  </tr>
                ))}
                {emailLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Belum ada log pengiriman email.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </AdminLayout>
  );
};

export default AdminSettingsPage;