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
  const [formData, setFormData] = useState({
    nama_perusahaan: 'Nur Wisata Haramain',
    alamat: 'Jl. Contoh Alamat No 123, Jakarta',
    telepon: '081234567890',
    email_notif: 'admin@nurwisata.com',
    komisi_rate: 10,
    admin_whatsapp: '+62 816-1435-489',
    current_pass: '',
    new_pass: '',
    confirm_pass: ''
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const records = await pb.collection('nwh_settings').getFullList({ filter: `setting_key="admin_whatsapp"`, $autoCancel: false });
        if (records.length > 0) {
          setWaSettingId(records[0].id);
          setFormData(prev => ({ ...prev, admin_whatsapp: records[0].setting_value }));
        }
      } catch (err) {
        console.log("Settings fetch err", err);
      }
    };
    loadSettings();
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

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Pengaturan umum berhasil disimpan');
      setLoading(false);
    }, 800);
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
            </div>
            <div className="md:col-span-2 mt-4 pt-4 border-t">
              <Button type="submit" disabled={loading} className="w-full md:w-auto px-8 bom-btn-primary">
                Simpan Pengaturan Umum
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

    </AdminLayout>
  );
};

export default AdminSettingsPage;