import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { FolderUp, Archive, CheckCircle, Download, Trash2, File as FileIcon, FileText } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const DocumentUploadPage = () => {
  const { currentUser } = useAuth();
  const [jamaahs, setJamaahs] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [masterDokumen, setMasterDokumen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upload');

  // Upload State
  const [selectedJamaahId, setSelectedJamaahId] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('Dokumen Lainnya');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  const [docTypes, setDocTypes] = useState(['Dokumen Lainnya']);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Resolve the real nwh_agents.id for the logged-in user
      // because agen_id in nwh_jamaah refers to nwh_agents.id, not users.id
      let agentId = currentUser?.id;
      const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
      if (!isAdmin && currentUser?.id) {
        try {
          const agentRecords = await pb.collection('nwh_agents').getFullList({
            filter: `user_id = "${currentUser.id}"`,
            $autoCancel: false
          });
          if (agentRecords.length > 0) agentId = agentRecords[0].id;
        } catch (e) {
          console.warn('Could not resolve agent id:', e.message);
        }
      }

      const [jamaahRes, docRes, masterRes] = await Promise.all([
        pb.collection('nwh_jamaah').getFullList({
          filter: isAdmin ? '' : `agen_id = "${agentId}"`,
          $autoCancel: false 
        }),
        pb.collection('nwh_jamaah_dokumen').getFullList({
          expand: 'jamaah_id',
          sort: '-created',
          filter: isAdmin ? '' : `jamaah_id.agen_id = "${agentId}"`,
          $autoCancel: false
        }),
        pb.collection('nwh_master_dokumen').getFullList({ sort: '-created_at', $autoCancel: false }).catch(() => [])
      ]);
      setJamaahs(jamaahRes);
      setDocuments(docRes);
      setMasterDokumen(masterRes);
      if (masterRes && masterRes.length > 0) {
        setDocTypes([...masterRes.map(m => m.nama_dokumen), 'Surat Rekomendasi', 'Dokumen Lainnya']);
      } else {
        setDocTypes(['Formulir Kesehatan', 'Surat Keterangan Sehat', 'Hasil Lab', 'Vaksin', 'KTP', 'Paspor', 'Kartu Keluarga', 'Surat Rekomendasi', 'Dokumen Lainnya']);
      }
    } catch (err) {
      console.error(err);
      toast.error('Gagal memuat data dokumen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(`Format file ${file.name} tidak didukung.`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`Ukuran file ${file.name} melebihi 10MB.`);
      return false;
    }
    return true;
  };

  const processFiles = async (files) => {
    if (!selectedJamaahId) {
      toast.error('Silakan pilih jamaah terlebih dahulu sebelum mengupload.');
      return;
    }

    const validFiles = Array.from(files).filter(validateFile);
    if (validFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const formData = new FormData();
        formData.append('jamaah_id', selectedJamaahId);
        formData.append('file_path', file);
        if (selectedDocType === 'Surat Rekomendasi') {
          formData.append('nomor_surat', `SR-${Date.now()}`);
          await pb.collection('nwh_surat_rekomendasi').create(formData, { $autoCancel: false });
        } else {
          formData.append('tipe_dokumen', selectedDocType);
          formData.append('status_verifikasi', 'uploaded'); // Matches required schema
          formData.append('tanggal_upload', new Date().toISOString());
          await pb.collection('nwh_jamaah_dokumen').create(formData, { $autoCancel: false });
        }
        setUploadProgress(Math.round(((i + 1) / validFiles.length) * 100));
      }
      
      toast.success(`${validFiles.length} dokumen berhasil diupload.`);
      fetchData();
      setActiveTab('arsip');
    } catch (error) {
      console.error(error);
      toast.error('Terjadi kesalahan saat upload dokumen.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Yakin ingin menghapus dokumen ini?')) {
      try {
        await pb.collection('nwh_jamaah_dokumen').delete(id, { $autoCancel: false });
        toast.success('Dokumen berhasil dihapus');
        fetchData();
      } catch(err) {
        toast.error('Gagal menghapus dokumen');
      }
    }
  };

  const handleDownload = (doc) => {
    const url = `${import.meta.env.VITE_API_URL || ''}${doc.file_path}`;
    window.open(url, '_blank');
  };

  const renderBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'approved') return <span className="admin-badge-green">Approved</span>;
    if (s === 'rejected') return <span className="admin-badge-red">Rejected</span>;
    if (s === 'pending') return <span className="admin-badge-orange">Pending Review</span>;
    return <span className="admin-badge-gray">Uploaded</span>;
  };

  const tabs = [
    { id: 'upload', label: 'Upload Dokumen', icon: FolderUp },
    { id: 'arsip', label: 'Arsip & Status', icon: Archive },
  ];

  return (
    <Layout>
      <Helmet><title>Manajemen Dokumen - BOM</title></Helmet>

      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dokumen Persyaratan</h1>
          <p className="text-gray-500">Kelola dan unggah dokumen penting jamaah, pantau status verifikasi dari pusat.</p>
        </div>

        <div className="flex border-b border-gray-200 hide-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-300 relative ${
                activeTab === tab.id ? 'text-primary' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabDoc" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          ))}
        </div>

        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Pilih Jamaah</label>
                    <select 
                      value={selectedJamaahId} 
                      onChange={(e) => setSelectedJamaahId(e.target.value)}
                      className="admin-input"
                    >
                      <option value="">-- Pilih Jamaah --</option>
                      {jamaahs.map(j => (
                        <option key={j.id} value={j.id}>{j.nama} (NUP: {j.nup})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Jenis Dokumen</label>
                    <select
                      className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      value={selectedDocType}
                      onChange={(e) => setSelectedDocType(e.target.value)}
                    >
                      {docTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div 
                  className={`w-full min-h-[300px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-colors cursor-pointer ${
                    isDragging ? 'bg-primary/5 border-primary' : 'bg-gray-50 border-gray-300 hover:bg-gray-100'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileInput} 
                    className="hidden" 
                    multiple 
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  
                  {uploading ? (
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4"></div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Mengunggah...</h3>
                      <div className="w-64 bg-gray-200 rounded-full h-2 mb-2 overflow-hidden">
                        <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center pointer-events-none">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                        <FolderUp className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">Klik atau Drag Dokumen Kesini</h3>
                      <p className="text-sm text-gray-500 mb-4">Format: PDF, JPG, PNG, DOC (Maks. 10MB)</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'arsip' && (
              <motion.div
                key="arsip"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="admin-table-container"
              >
                {loading ? (
                  <div className="p-8 text-center text-gray-500">Memuat data...</div>
                ) : documents.length === 0 ? (
                  <div className="p-12 flex flex-col items-center text-center">
                    <Archive className="w-12 h-12 text-gray-300 mb-4" />
                    <p className="text-lg font-medium text-gray-900">Belum ada dokumen</p>
                    <p className="text-gray-500">Mulai unggah dokumen untuk jamaah Anda.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Dokumen</th>
                          <th>Tipe</th>
                          <th>Tanggal Upload</th>
                          <th>Status Verifikasi</th>
                          <th className="text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc) => (
                          <tr key={doc.id}>
                            <td>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <FileIcon className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{doc.expand?.jamaah_id?.nama || 'Unknown'}</p>
                                  <p className="text-xs text-gray-500 max-w-[200px] truncate">{doc.file_path}</p>
                                </div>
                              </div>
                            </td>
                            <td>{doc.tipe_dokumen || '-'}</td>
                            <td>{doc.tanggal_upload ? new Date(doc.tanggal_upload).toLocaleDateString('id-ID') : '-'}</td>
                            <td>
                              <div className="flex flex-col items-start gap-1">
                                {renderBadge(doc.status_verifikasi)}
                                {doc.status_verifikasi === 'rejected' && doc.alasan_reject && (
                                  <span className="text-[11px] text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded mt-1">
                                    Alasan: {doc.alasan_reject}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleDownload(doc)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Download">
                                  <Download className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(doc.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Hapus">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

export default DocumentUploadPage;