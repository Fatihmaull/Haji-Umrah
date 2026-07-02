import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';
import { User, Shield, Save, CheckCircle, FileText, HeartPulse, Link as LinkIcon, Settings } from 'lucide-react';

const ProfilePage = () => {
  const { currentUser, logout } = useAuth();
  
  // Initial state based on current user or defaults
  const [formData, setFormData] = useState({
    // Dasar
    nama: '', email: '', telepon: '', dob: '', gender: '', alamat: '', kota: '', provinsi: '', kode_pos: '',
    // Pekerjaan
    no_identitas: '', jenis_identitas: '', tgl_berlaku_id: '', tempat_kerja_prev: '', pengalaman: '', posisi_terakhir: '', alasan_gabung: '',
    // Bank
    nama_bank: '', no_rekening: '', atas_nama: '', jenis_rekening: '', npwp: '',
    // Keluarga
    nama_pasangan: '', nama_anak: '', jumlah_tanggungan: '', kontak_darurat: '', hub_darurat: '',
    // Kesehatan
    gol_darah: '', riwayat_penyakit: '', alergi: '', status_vaksin: '', no_asuransi: '',
    // Sosial Media
    linkedin: '', instagram: '', facebook: '', whatsapp_biz: '',
    // Preferensi
    bahasa: 'id', zona_waktu: 'Asia/Jakarta', notif_email: true, notif_wa: true, notif_sms: false
  });

  const [isSaving, setIsSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Load existing data from DB
  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        nama: currentUser.nama || '',
        email: currentUser.email || '',
        telepon: currentUser.telepon || currentUser.phone || '',
        alamat: currentUser.alamat || '',
        kota: currentUser.kota || '',
        no_rekening: currentUser.rekening || currentUser.no_rekening || '',
        nama_bank: currentUser.nama_bank || '',
        atas_nama: currentUser.atas_nama || '',
        pengalaman: currentUser.pengalaman || ''
      }));
    }
  }, [currentUser]);

  // Handle Form Change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Validate and Save
  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      // Auto-save logic (Updates PocketBase agent record)
      // We map our extensive formData back to supported PocketBase fields where applicable
      if (currentUser?.id) {
        await pb.collection('nwh_agents').update(currentUser.id, {
          nama: formData.nama,
          phone: formData.telepon,
          alamat: formData.alamat,
          kota: formData.kota,
          rekening: formData.no_rekening,
          nama_bank: formData.nama_bank,
          atas_nama: formData.atas_nama,
          pengalaman: formData.pengalaman,
          profile_completion: calculateCompletion()
        }, { $autoCancel: false });
      }
      toast.success('Progres berhasil disimpan secara otomatis');
    } catch (err) {
      console.error(err);
      toast.error('Gagal menyimpan progres');
    } finally {
      setIsSaving(false);
    }
  };

  const calculateCompletion = () => {
    const totalFields = Object.keys(formData).length;
    const filledFields = Object.values(formData).filter(v => v !== '' && v !== null && v !== undefined).length;
    return Math.round((filledFields / totalFields) * 100);
  };

  const submitFinal = async () => {
    setShowConfirm(false);
    await handleSaveDraft();
    toast.success('Profil lengkap berhasil disimpan!');
  };

  return (
    <Layout>
      <Helmet><title>Profil Agen & Preferensi - Bahana Partnership</title></Helmet>
      
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        
        {/* Header Profile High Contrast Card */}
        <ModernCard variant="profile" className="flex flex-col md:flex-row items-center md:items-start gap-6 pt-8 pb-6">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[hsl(var(--profile-icon))] to-emerald-600 text-white flex items-center justify-center shadow-inner shrink-0 border-4 border-white">
            <User className="w-10 h-10" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-extrabold text-[hsl(var(--profile-heading))] tracking-tight mb-2">
              {currentUser?.nama || currentUser?.email?.split('@')[0] || 'Administrator'}
            </h2>
            <div className="flex flex-col md:flex-row items-center gap-3 text-[hsl(var(--profile-subtitle))] font-medium text-sm">
              <span className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full"><Shield className="w-4 h-4 text-[hsl(var(--profile-icon))]" /> {currentUser?.role || 'Agen Resmi'}</span>
              <span>{currentUser?.email}</span>
            </div>
            
            <div className="mt-6 flex items-center gap-4">
              <div className="flex-1 max-w-xs h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-[hsl(var(--profile-icon))]" style={{ width: `${calculateCompletion()}%` }}></div>
              </div>
              <span className="text-xs font-bold text-[hsl(var(--profile-icon))]">{calculateCompletion()}% Lengkap</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
            <Button onClick={() => setShowConfirm(true)} disabled={isSaving} className="bg-[hsl(var(--profile-icon))] text-white hover:bg-[hsl(var(--profile-icon))]/90 w-full">
              {isSaving ? 'Menyimpan...' : <><Save className="w-4 h-4 mr-2"/> Simpan Final</>}
            </Button>
            <Button variant="outline" onClick={logout} className="border-red-200 text-red-600 hover:bg-red-50 w-full">
              Logout Sesi
            </Button>
          </div>
        </ModernCard>

        {/* 8-Tab Form System */}
        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl overflow-hidden">
          <Tabs defaultValue="dasar" className="w-full">
            <div className="overflow-x-auto hide-scrollbar border-b border-gray-100 bg-gray-50/50 p-2">
              <TabsList className="h-auto bg-transparent flex justify-start gap-1 p-0">
                <TabsTrigger value="dasar" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Info Dasar</TabsTrigger>
                <TabsTrigger value="pekerjaan" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Pekerjaan</TabsTrigger>
                <TabsTrigger value="bank" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Bank & Pajak</TabsTrigger>
                <TabsTrigger value="keluarga" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Keluarga</TabsTrigger>
                <TabsTrigger value="kesehatan" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Kesehatan</TabsTrigger>
                <TabsTrigger value="sosmed" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Sosial Media</TabsTrigger>
                <TabsTrigger value="preferensi" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Preferensi</TabsTrigger>
                <TabsTrigger value="dokumen" className="rounded-xl px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[hsl(var(--profile-icon))]">Dokumen</TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 md:p-8">
              {/* TAB 1: INFORMASI DASAR */}
              <TabsContent value="dasar" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <User className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Informasi Dasar</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-gray-700">Nama Lengkap *</Label><Input name="nama" value={formData.nama} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="Sesuai KTP" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Email Utama *</Label><Input type="email" name="email" value={formData.email} onChange={handleChange} className="border-gray-300 text-black bg-gray-50" readOnly /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Nomor Telepon/WA *</Label><Input name="telepon" value={formData.telepon} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="0812xxxxxx" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Tanggal Lahir</Label><Input type="date" name="dob" value={formData.dob} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2">
                    <Label className="text-gray-700">Jenis Kelamin</Label>
                    <Select value={formData.gender} onValueChange={(val) => handleSelectChange('gender', val)}>
                      <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih Jenis Kelamin" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="L">Laki-laki</SelectItem>
                        <SelectItem value="P">Perempuan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-gray-700">Provinsi</Label><Input name="provinsi" value={formData.provinsi} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Kota/Kabupaten</Label><Input name="kota" value={formData.kota} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Kode Pos</Label><Input name="kode_pos" value={formData.kode_pos} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-gray-700">Alamat Lengkap</Label><Textarea name="alamat" value={formData.alamat} onChange={handleChange} className="border-gray-300 text-black bg-white min-h-[100px]" /></div>
                </div>
              </TabsContent>

              {/* TAB 2: INFORMASI PEKERJAAN */}
              <TabsContent value="pekerjaan" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <FileText className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Informasi Identitas & Pekerjaan</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700">Jenis Identitas</Label>
                    <Select value={formData.jenis_identitas} onValueChange={(val) => handleSelectChange('jenis_identitas', val)}>
                      <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih Tipe" /></SelectTrigger>
                      <SelectContent><SelectItem value="KTP">KTP</SelectItem><SelectItem value="Paspor">Paspor</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-gray-700">Nomor Identitas (NIK/Paspor)</Label><Input name="no_identitas" value={formData.no_identitas} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Masa Berlaku Identitas</Label><Input type="date" name="tgl_berlaku_id" value={formData.tgl_berlaku_id} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Lama Pengalaman Sales (Tahun)</Label><Input type="number" name="pengalaman" value={formData.pengalaman} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="Contoh: 3" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-gray-700">Perusahaan/Agensi Sebelumnya</Label><Input name="tempat_kerja_prev" value={formData.tempat_kerja_prev} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-gray-700">Alasan Bergabung di Bahana</Label><Textarea name="alasan_gabung" value={formData.alasan_gabung} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                </div>
              </TabsContent>

              {/* TAB 3: INFORMASI BANK */}
              <TabsContent value="bank" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <Shield className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Informasi Keuangan</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-gray-700">Nama Bank *</Label><Input name="nama_bank" value={formData.nama_bank} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="BCA, BSI, Mandiri..." /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Nomor Rekening *</Label><Input name="no_rekening" value={formData.no_rekening} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Atas Nama Rekening *</Label><Input name="atas_nama" value={formData.atas_nama} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2">
                    <Label className="text-gray-700">Jenis Rekening</Label>
                    <Select value={formData.jenis_rekening} onValueChange={(val) => handleSelectChange('jenis_rekening', val)}>
                      <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih Jenis" /></SelectTrigger>
                      <SelectContent><SelectItem value="Tabungan">Tabungan</SelectItem><SelectItem value="Giro">Giro</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-gray-700">NPWP (Opsional)</Label><Input name="npwp" value={formData.npwp} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="XX.XXX.XXX.X-XXX.XXX" /></div>
                </div>
              </TabsContent>

              {/* TAB 4: KELUARGA */}
              <TabsContent value="keluarga" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <User className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Kontak Keluarga & Darurat</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-gray-700">Nama Pasangan (Opsional)</Label><Input name="nama_pasangan" value={formData.nama_pasangan} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Jumlah Tanggungan</Label><Input type="number" name="jumlah_tanggungan" value={formData.jumlah_tanggungan} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Kontak Darurat (No HP) *</Label><Input name="kontak_darurat" value={formData.kontak_darurat} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Hubungan Kontak Darurat *</Label><Input name="hub_darurat" value={formData.hub_darurat} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="Istri, Suami, Saudara..." /></div>
                </div>
              </TabsContent>

              {/* TAB 5: KESEHATAN */}
              <TabsContent value="kesehatan" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <HeartPulse className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Informasi Kesehatan</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700">Golongan Darah</Label>
                    <Select value={formData.gol_darah} onValueChange={(val) => handleSelectChange('gol_darah', val)}>
                      <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih" /></SelectTrigger>
                      <SelectContent><SelectItem value="A">A</SelectItem><SelectItem value="B">B</SelectItem><SelectItem value="AB">AB</SelectItem><SelectItem value="O">O</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700">Status Vaksin Meningitis</Label>
                    <Select value={formData.status_vaksin} onValueChange={(val) => handleSelectChange('status_vaksin', val)}>
                      <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih Status" /></SelectTrigger>
                      <SelectContent><SelectItem value="Sudah">Sudah Vaksin</SelectItem><SelectItem value="Belum">Belum Vaksin</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-gray-700">Alergi (Opsional)</Label><Input name="alergi" value={formData.alergi} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">No Asuransi Pribadi (Opsional)</Label><Input name="no_asuransi" value={formData.no_asuransi} onChange={handleChange} className="border-gray-300 text-black bg-white" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-gray-700">Riwayat Penyakit Serius</Label><Textarea name="riwayat_penyakit" value={formData.riwayat_penyakit} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="Kosongkan jika tidak ada" /></div>
                </div>
              </TabsContent>

              {/* TAB 6: SOSMED */}
              <TabsContent value="sosmed" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <LinkIcon className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Jejaring Sosial Media</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-gray-700">LinkedIn URL</Label><Input name="linkedin" value={formData.linkedin} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="https://linkedin.com/in/..." /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Instagram Handle</Label><Input name="instagram" value={formData.instagram} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="@username" /></div>
                  <div className="space-y-2"><Label className="text-gray-700">Facebook URL</Label><Input name="facebook" value={formData.facebook} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="https://facebook.com/..." /></div>
                  <div className="space-y-2"><Label className="text-gray-700">WhatsApp Business (Jika ada)</Label><Input name="whatsapp_biz" value={formData.whatsapp_biz} onChange={handleChange} className="border-gray-300 text-black bg-white" placeholder="0812..." /></div>
                </div>
              </TabsContent>

              {/* TAB 7: PREFERENSI */}
              <TabsContent value="preferensi" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <Settings className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Pengaturan Preferensi</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-gray-700">Bahasa Sistem</Label>
                      <Select value={formData.bahasa} onValueChange={(val) => handleSelectChange('bahasa', val)}>
                        <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih" /></SelectTrigger>
                        <SelectContent><SelectItem value="id">Bahasa Indonesia</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700">Zona Waktu</Label>
                      <Select value={formData.zona_waktu} onValueChange={(val) => handleSelectChange('zona_waktu', val)}>
                        <SelectTrigger className="border-gray-300 text-black bg-white"><SelectValue placeholder="Pilih" /></SelectTrigger>
                        <SelectContent><SelectItem value="Asia/Jakarta">WIB (Asia/Jakarta)</SelectItem><SelectItem value="Asia/Makassar">WITA (Asia/Makassar)</SelectItem><SelectItem value="Asia/Jayapura">WIT (Asia/Jayapura)</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-6 border border-gray-200 p-5 rounded-2xl bg-gray-50/50">
                    <h4 className="font-semibold text-gray-900">Notifikasi Komunikasi</h4>
                    <div className="flex items-center justify-between">
                      <Label className="text-gray-700 cursor-pointer" htmlFor="notif-email">Notifikasi via Email</Label>
                      <Switch id="notif-email" checked={formData.notif_email} onCheckedChange={(c) => handleSelectChange('notif_email', c)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-gray-700 cursor-pointer" htmlFor="notif-wa">Notifikasi via WhatsApp</Label>
                      <Switch id="notif-wa" checked={formData.notif_wa} onCheckedChange={(c) => handleSelectChange('notif_wa', c)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-gray-700 cursor-pointer" htmlFor="notif-sms">Notifikasi via SMS</Label>
                      <Switch id="notif-sms" checked={formData.notif_sms} onCheckedChange={(c) => handleSelectChange('notif_sms', c)} />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 8: DOKUMEN */}
              <TabsContent value="dokumen" className="space-y-6 mt-0">
                <div className="flex items-center gap-2 mb-6 border-b pb-4">
                  <FileText className="text-[hsl(var(--profile-icon))] w-5 h-5" />
                  <h3 className="text-lg font-bold text-[hsl(var(--profile-heading))]">Dokumen Pendukung</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-dashed border-gray-300 p-6 rounded-xl flex flex-col items-center justify-center bg-gray-50/50 text-center">
                    <User className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm font-semibold text-gray-700 mb-1">Foto Profil Resmi</p>
                    <p className="text-xs text-gray-500 mb-4">Format JPG/PNG, maks 2MB</p>
                    <Button variant="outline" size="sm">Upload File</Button>
                  </div>
                  <div className="border border-dashed border-gray-300 p-6 rounded-xl flex flex-col items-center justify-center bg-gray-50/50 text-center">
                    <FileText className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm font-semibold text-gray-700 mb-1">KTP / Identitas</p>
                    <p className="text-xs text-gray-500 mb-4">Scan KTP Asli, maks 2MB</p>
                    <Button variant="outline" size="sm">Upload File</Button>
                  </div>
                  <div className="border border-dashed border-gray-300 p-6 rounded-xl flex flex-col items-center justify-center bg-gray-50/50 text-center">
                    <Shield className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm font-semibold text-gray-700 mb-1">Sertifikat Agensi</p>
                    <p className="text-xs text-gray-500 mb-4">Optional, jika memiliki sertifikat</p>
                    <Button variant="outline" size="sm">Upload File</Button>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[hsl(var(--profile-heading))]"><CheckCircle className="text-green-600 w-5 h-5"/> Konfirmasi Simpan</DialogTitle>
            <DialogDescription className="text-gray-600 pt-2">
              Pastikan semua data yang dimasukkan sudah benar dan valid. Data ini akan digunakan untuk proses verifikasi agensi dan pencairan komisi Anda ke depannya.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowConfirm(false)} className="border-gray-200">Batal</Button>
            <Button onClick={submitFinal} className="bg-[hsl(var(--profile-icon))] text-white hover:bg-[hsl(var(--profile-icon))]/90">Ya, Simpan Final</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default ProfilePage;