import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, FileText, FileCheck2 } from 'lucide-react';
import { jsPDF } from "jspdf";

const RekomendasiPasporPage = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [jamaah, setJamaah] = useState(null);
  const [riwayat, setRiwayat] = useState([]);
  
  const [formData, setFormData] = useState({
    nama_lengkap: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    alamat: '',
    kota_kabupaten: '',
    provinsi: '',
    kantor_imigrasi: '',
    persetujuan: false
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchJamaahData = async () => {
      try {
        if (!currentUser?.jamaah_id) return;
        const data = await pb.collection('nwh_jamaah').getOne(currentUser.jamaah_id, {
          expand: 'agen_id'
        });
        setJamaah(data);
        
        // Auto fill basic data if possible
        if (data) {
          setFormData(prev => ({
            ...prev,
            nama_lengkap: data.nama_lengkap?.toUpperCase() || '',
            tempat_lahir: data.tempat_lahir?.toUpperCase() || '',
            tanggal_lahir: data.tanggal_lahir || '',
            alamat: data.alamat?.toUpperCase() || '',
            kota_kabupaten: data.kota?.toUpperCase() || '',
            provinsi: data.provinsi?.toUpperCase() || '',
          }));
        }

        fetchRiwayat(currentUser.jamaah_id);
      } catch (err) {
        console.error("Error fetching jamaah data:", err);
      }
    };
    
    fetchJamaahData();
  }, [currentUser]);

  const fetchRiwayat = async (jamaah_id) => {
    try {
      const records = await pb.collection('nwh_rekomendasi_paspor').getFullList({
        filter: `jamaah_id = "${jamaah_id}"`,
        sort: '-created'
      });
      setRiwayat(records);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Auto-Caps Lock for specific fields
    const upperFields = ['nama_lengkap', 'tempat_lahir', 'alamat', 'kota_kabupaten', 'provinsi'];
    const finalValue = upperFields.includes(name) ? value.toUpperCase() : value;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : finalValue
    }));
    
    // Clear error on type
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nama_lengkap) newErrors.nama_lengkap = 'Nama Lengkap wajib diisi';
    if (!formData.tempat_lahir) newErrors.tempat_lahir = 'Tempat Lahir wajib diisi';
    if (!formData.tanggal_lahir) newErrors.tanggal_lahir = 'Tanggal Lahir wajib diisi';
    if (!formData.alamat) newErrors.alamat = 'Alamat Lengkap wajib diisi';
    if (!formData.kota_kabupaten) newErrors.kota_kabupaten = 'Kota/Kabupaten wajib diisi';
    if (!formData.provinsi) newErrors.provinsi = 'Provinsi wajib diisi';
    if (!formData.kantor_imigrasi) newErrors.kantor_imigrasi = 'Kantor Imigrasi wajib diisi';
    if (!formData.persetujuan) newErrors.persetujuan = 'Anda harus menyetujui syarat & ketentuan hukum';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generatePDF = (data) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // We simulate the Kemenag + Company Header since we don't have the exact image
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(212, 175, 55); // Gold/Orange color for company name
    doc.text("PT. BAHANA OPTIMAL MANDIRI", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("BADAR TOUR & TRAVEL", 105, 26, { align: "center" });

    // Add a horizontal line
    doc.setLineWidth(0.5);
    doc.line(20, 32, 190, 32);
    doc.setLineWidth(1.0);
    doc.line(20, 33, 190, 33);

    // KEMENAG RI text on right
    doc.setFontSize(10);
    doc.text("KEMENAG RI", 190, 20, { align: "right" });
    doc.text("SK. U.22 Tahun 2022", 190, 25, { align: "right" });

    // Header info
    doc.setFont("helvetica", "normal");
    const today = new Date();
    const formattedDate = `${today.getDate().toString().padStart(2, '0')} ${today.toLocaleString('id-ID', { month: 'long' })} ${today.getFullYear()}`;

    // Generate random Nomor Surat just for PDF display
    const randomNumber = Math.floor(100 + Math.random() * 900);
    doc.text(`Nomor     : 009/BADAR-BOM/VI/${today.getFullYear()}`, 20, 45);
    doc.text(`Lampiran  : -`, 20, 50);
    doc.text(`Perihal     : Surat Permohonan Pembuatan Paspor`, 20, 55);

    // Kepada Yth
    doc.text("Kepada Yth,", 20, 70);
    doc.setFont("helvetica", "bold");
    doc.text(`${data.kantor_imigrasi}`, 20, 75);
    doc.setFont("helvetica", "normal");
    doc.text("Di Tempat", 20, 80);

    // Body
    doc.text("Saya yang bertanda tangan dibawah ini :", 20, 95);
    doc.text("Nama", 25, 105); doc.text(": AHMAD SAFII", 60, 105);
    doc.text("Jabatan", 25, 110); doc.text(": DIREKTUR UTAMA", 60, 110);
    doc.text("Alamat", 25, 115); 
    doc.text(": Jl. H Djairi RT 004 RW 02 Kel. Rawa Buaya Kec Cengkareng", 60, 115);
    doc.text("  Kota Jakarta Barat", 60, 120);

    doc.text("Bersama ini saya mengajukan permohonan paspor untuk calon jama'ah umroh dengan data", 20, 135);
    doc.text("sebagai berikut :", 20, 140);

    // Jamaah Info
    doc.text("Nama", 25, 155); 
    doc.setFont("helvetica", "bold");
    doc.text(`: ${data.nama_lengkap}`, 60, 155);
    doc.setFont("helvetica", "normal");

    // Format DD-MM-YYYY
    const [year, month, day] = data.tanggal_lahir.split('-');
    const formattedBirth = `${day}-${month}-${year}`;

    doc.text("Tempat/Tgl Lahir", 25, 160); 
    doc.text(`: ${data.tempat_lahir}, ${formattedBirth}`, 60, 160);
    
    doc.text("Alamat", 25, 165); 
    
    // Handle long address
    const splitAlamat = doc.splitTextToSize(`: ${data.alamat}, ${data.kota_kabupaten} Prov. ${data.provinsi}`, 130);
    doc.text(splitAlamat, 60, 165);

    const afterAlamatY = 165 + (splitAlamat.length * 5) + 10;

    // Persetujuan
    doc.text("Benar yang bersangkutan telah mendaftar dan berniat melaksanakan Ibadah umroh melalui", 20, afterAlamatY);
    doc.text("kami, bedasarkan DIRJEN SE Imigrasi No. IMI-0342.GR.01.01 Tahun 2014 tentang penelitian", 20, afterAlamatY + 5);
    doc.text("penerbitan pengurusan paspor RI oleh PPIU tanggal 04 Maret 2014, kami menyatakan", 20, afterAlamatY + 10);
    doc.text("bahwa :", 20, afterAlamatY + 15);

    const point1 = doc.splitTextToSize("1. Permohonan paspor RI adalah warga WNI yang sebenarnya akan melakukan perjalanan ke Arab Saudi dalam rangka menjalankan Ibadah umroh.", 160);
    doc.text(point1, 25, afterAlamatY + 25);

    const point2 = doc.splitTextToSize("2. Akan menjamin bahwa rombongan calon jama'ah yang kami tidak akan melakukan pelanggaran peraturan keimigrasian berupa penyalahgunaan izin tinggal, tinggal melebihi izin tinggal (Overstay), memalsukan atau membuatkan paspor palsu yang diberikan kepada calon jama'ah atau bekerja secara ilegal.", 160);
    doc.text(point2, 25, afterAlamatY + 35 + (point1.length * 5));

    const closingY = afterAlamatY + 35 + (point1.length * 5) + (point2.length * 5) + 10;
    
    const closing = doc.splitTextToSize("Demikian surat pernyataan dan jaminan ini kami sampaikan, apabila kami tidak memenuhi kewajiban sebagaimana tersebut diatas, kami menerima sanksi sesuai dengan ketentuan peraturan perundang-undangan yang berlaku.", 170);
    doc.text(closing, 20, closingY);

    // Signatures
    const sigY = closingY + (closing.length * 5) + 15;
    
    doc.text(`Jakarta, ${formattedDate}`, 190, sigY, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text("PT. BAHANA OPTIMAL MANDIRI", 190, sigY + 5, { align: "right" });
    
    // space for signature
    doc.text("H. AHMAD SAFII, S.H", 190, sigY + 30, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text("Direktur Utama", 190, sigY + 35, { align: "right" });

    // Footer
    doc.setLineWidth(0.5);
    doc.line(20, 275, 190, 275);
    doc.setLineWidth(1.0);
    doc.line(20, 276, 190, 276);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Office : Jl. Haji Djari, RT.001 RW.002, Kel. Rawabuaya, Kec. Cengkareng,", 105, 282, { align: "center" });
    doc.text("Kota Adm Jakarta Barat, DKI Jakarta 11740", 105, 287, { align: "center" });
    doc.text("Telp : 02154334468, Email : bahanaoptimamandiri@gmail.com", 105, 292, { align: "center" });

    return doc;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Silakan lengkapi semua kolom wajib berwarna merah');
      return;
    }

    setLoading(true);
    try {
      // Generate PDF
      const doc = generatePDF(formData);
      
      // Save data to database
      await pb.collection('nwh_rekomendasi_paspor').create({
        jamaah_id: currentUser.jamaah_id,
        agen_id: jamaah?.agen_id || null,
        nama_lengkap: formData.nama_lengkap,
        tempat_lahir: formData.tempat_lahir,
        tanggal_lahir: formData.tanggal_lahir,
        alamat: formData.alamat,
        kota_kabupaten: formData.kota_kabupaten,
        provinsi: formData.provinsi,
        kantor_imigrasi: formData.kantor_imigrasi,
        status: 'Tercetak'
      });

      // Download PDF
      doc.save(`Surat_Rekomendasi_Paspor_${formData.nama_lengkap.replace(/\s+/g, '_')}.pdf`);
      
      toast.success('Surat rekomendasi berhasil dibuat dan diunduh');
      fetchRiwayat(currentUser.jamaah_id);
      
    } catch (err) {
      console.error(err);
      toast.error('Gagal memproses surat rekomendasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>Rekomendasi Paspor - Bahana Tour</title>
      </Helmet>
      
      <div className="max-w-4xl mx-auto space-y-6 pb-20 relative mt-8 lg:mt-0">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[hsl(var(--primary))]/20 to-transparent rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Formulir Rekomendasi Paspor</h1>
            <p className="text-gray-600">Panduan Alur Pengisian Data Rekomendasi Paspor Jama'ah Umroh secara mandiri.</p>
          </div>
        </div>

        <Card className="border-gray-100 shadow-sm">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <FileCheck2 className="w-5 h-5 text-[hsl(var(--primary))]" />
              Isi Data Sesuai KTP / Akte Lahir
            </CardTitle>
            <CardDescription>Sistem secara otomatis akan mengubah huruf menjadi KAPITAL untuk kolom Nama dan Alamat.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Nama Lengkap <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="nama_lengkap"
                    value={formData.nama_lengkap}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.nama_lengkap ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="AHMAD FAUZI MUSLIM..."
                  />
                  {errors.nama_lengkap && <p className="text-xs text-red-500 font-medium">{errors.nama_lengkap}</p>}
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Tanggal Lahir <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    name="tanggal_lahir"
                    value={formData.tanggal_lahir}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.tanggal_lahir ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                  />
                  {errors.tanggal_lahir && <p className="text-xs text-red-500 font-medium">{errors.tanggal_lahir}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Tempat Lahir <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="tempat_lahir"
                    value={formData.tempat_lahir}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.tempat_lahir ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="BANDUNG"
                  />
                  {errors.tempat_lahir && <p className="text-xs text-red-500 font-medium">{errors.tempat_lahir}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">Alamat Lengkap <span className="text-red-500">*</span></label>
                  <textarea
                    name="alamat"
                    value={formData.alamat}
                    onChange={handleInputChange}
                    rows={3}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.alamat ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="JL. BABAKAN WADANA RT. 005 RW. 008..."
                  />
                  {errors.alamat && <p className="text-xs text-red-500 font-medium">{errors.alamat}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Kota / Kabupaten <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="kota_kabupaten"
                    value={formData.kota_kabupaten}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.kota_kabupaten ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="KOTA BANDUNG"
                  />
                  {errors.kota_kabupaten && <p className="text-xs text-red-500 font-medium">{errors.kota_kabupaten}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Provinsi <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="provinsi"
                    value={formData.provinsi}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.provinsi ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="JAWA BARAT"
                  />
                  {errors.provinsi && <p className="text-xs text-red-500 font-medium">{errors.provinsi}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">Kantor Imigrasi Tujuan <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="kantor_imigrasi"
                    value={formData.kantor_imigrasi}
                    onChange={handleInputChange}
                    className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none transition-colors ${errors.kantor_imigrasi ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-gray-200'}`}
                    placeholder="Kantor Imigrasi Kelas 1 Bandung"
                  />
                  {errors.kantor_imigrasi && <p className="text-xs text-red-500 font-medium">{errors.kantor_imigrasi}</p>}
                </div>
              </div>

              <div className="mt-8 bg-gray-50 border border-gray-200 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="persetujuan"
                    name="persetujuan"
                    checked={formData.persetujuan}
                    onChange={handleInputChange}
                    className="mt-1 w-5 h-5 rounded border-gray-300 text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]"
                  />
                  <div className="flex-1">
                    <label htmlFor="persetujuan" className="text-sm text-gray-700 cursor-pointer font-medium leading-relaxed">
                      Saya menyatakan dengan sebenar-benarnya bahwa keberangkatan saya ke Arab Saudi adalah murni untuk menjalankan Ibadah Umroh. Saya menjamin tidak akan melakukan pelanggaran keimigrasian berupa overstay atau bekerja secara ilegal.
                    </label>
                    {errors.persetujuan && <p className="text-xs text-red-500 mt-2 font-bold">{errors.persetujuan}</p>}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-70"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    UNDUH SURAT REKOMENDASI (PDF)
                  </>
                )}
              </button>
            </form>
          </CardContent>
        </Card>

        {riwayat.length > 0 && (
          <Card className="border-gray-100 shadow-sm mt-8">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
                <FileText className="w-5 h-5 text-blue-500" />
                Riwayat Pengajuan
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {riwayat.map((item, idx) => (
                  <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                    <div>
                      <h4 className="font-semibold text-gray-900">Kantor Tujuan: {item.kantor_imigrasi}</h4>
                      <p className="text-sm text-gray-500 mt-1">Diajukan pada: {new Date(item.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold border border-green-200">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/6281234567890?text=Halo%20Admin%20Badar%20Tour,%20saya%20butuh%20bantuan%20mengisi%20form%20rekomendasi%20paspor." 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-xl hover:bg-green-600 transition-all hover:scale-110 z-50 flex items-center gap-2 group"
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
        </svg>
        <span className="font-semibold hidden group-hover:inline-block whitespace-nowrap">Bantuan CS</span>
      </a>
    </Layout>
  );
};

export default RekomendasiPasporPage;
