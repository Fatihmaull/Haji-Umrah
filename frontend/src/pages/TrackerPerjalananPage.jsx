import React, { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { Search, MapPin, Camera, Image as ImageIcon, X, CheckCircle2, Plane, Hotel, Home, Clock } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import useAgentId from '@/hooks/useAgentId.js';

// Mock Data
const MOCK_JOURNEY = [
  { id: 'J01', nama: 'Budi Santoso', paket: 'Umrah Reguler 9 Hari', status: 'Selesai', lokasi: 'Jakarta (Tiba)', tgl_berangkat: '2026-05-10', tgl_kembali: '2026-05-19', timeline: [ { stage: 'Berangkat', date: '2026-05-10', time: '14:30', done: true }, { stage: 'Tiba', date: '2026-05-11', time: '02:15', done: true }, { stage: 'Mulai ibadah', date: '2026-05-12', time: '08:00', done: true }, { stage: 'Selesai ibadah', date: '2026-05-17', time: '18:00', done: true }, { stage: 'Kembali', date: '2026-05-19', time: '09:45', done: true } ], photos: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400&q=80', 'https://images.unsplash.com/photo-1565552643983-c65d64821a81?w=400&q=80'] },
  { id: 'J02', nama: 'Siti Aminah', paket: 'Umrah Plus Turki', status: 'Dalam ibadah', lokasi: 'Makkah', tgl_berangkat: '2026-06-15', tgl_kembali: '2026-06-25', timeline: [ { stage: 'Berangkat', date: '2026-06-15', time: '10:00', done: true }, { stage: 'Tiba', date: '2026-06-16', time: '01:30', done: true }, { stage: 'Mulai ibadah', date: '2026-06-17', time: '07:00', done: true }, { stage: 'Selesai ibadah', date: '-', time: '-', done: false }, { stage: 'Kembali', date: '-', time: '-', done: false } ], photos: ['https://images.unsplash.com/photo-1565552643983-c65d64821a81?w=400&q=80'] },
  { id: 'J03', nama: 'Andi Wijaya', paket: 'Umrah VIP 12 Hari', status: 'Dalam perjalanan', lokasi: 'Penerbangan SV819', tgl_berangkat: '2026-06-19', tgl_kembali: '2026-07-01', timeline: [ { stage: 'Berangkat', date: '2026-06-19', time: '16:45', done: true }, { stage: 'Tiba', date: '-', time: '-', done: false }, { stage: 'Mulai ibadah', date: '-', time: '-', done: false }, { stage: 'Selesai ibadah', date: '-', time: '-', done: false }, { stage: 'Kembali', date: '-', time: '-', done: false } ], photos: [] },
  { id: 'J04', nama: 'Dewi Lestari', paket: 'Umrah Reguler 9 Hari', status: 'Belum berangkat', lokasi: 'Persiapan', tgl_berangkat: '2026-06-25', tgl_kembali: '2026-07-04', timeline: [ { stage: 'Berangkat', date: '-', time: '-', done: false }, { stage: 'Tiba', date: '-', time: '-', done: false }, { stage: 'Mulai ibadah', date: '-', time: '-', done: false }, { stage: 'Selesai ibadah', date: '-', time: '-', done: false }, { stage: 'Kembali', date: '-', time: '-', done: false } ], photos: [] },
  { id: 'J05', nama: 'Rudi Hermawan', paket: 'Umrah Plus Dubai', status: 'Sudah tiba', lokasi: 'Jeddah', tgl_berangkat: '2026-06-18', tgl_kembali: '2026-06-28', timeline: [ { stage: 'Berangkat', date: '2026-06-18', time: '09:00', done: true }, { stage: 'Tiba', date: '2026-06-19', time: '03:45', done: true }, { stage: 'Mulai ibadah', date: '-', time: '-', done: false }, { stage: 'Selesai ibadah', date: '-', time: '-', done: false }, { stage: 'Kembali', date: '-', time: '-', done: false } ], photos: [] },
  { id: 'J06', nama: 'Sri Rahayu', paket: 'Umrah Reguler 9 Hari', status: 'Selesai', lokasi: 'Surabaya (Tiba)', tgl_berangkat: '2026-04-20', tgl_kembali: '2026-04-29', timeline: [ { stage: 'Berangkat', date: '2026-04-20', time: '11:30', done: true }, { stage: 'Tiba', date: '2026-04-21', time: '04:15', done: true }, { stage: 'Mulai ibadah', date: '2026-04-22', time: '08:00', done: true }, { stage: 'Selesai ibadah', date: '2026-04-27', time: '18:00', done: true }, { stage: 'Kembali', date: '2026-04-29', time: '14:45', done: true } ], photos: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400&q=80'] },
  { id: 'J07', nama: 'Hendro Siswanto', paket: 'Umrah VIP 12 Hari', status: 'Kembali', lokasi: 'Penerbangan SV820', tgl_berangkat: '2026-06-08', tgl_kembali: '2026-06-20', timeline: [ { stage: 'Berangkat', date: '2026-06-08', time: '14:30', done: true }, { stage: 'Tiba', date: '2026-06-09', time: '02:15', done: true }, { stage: 'Mulai ibadah', date: '2026-06-10', time: '08:00', done: true }, { stage: 'Selesai ibadah', date: '2026-06-18', time: '18:00', done: true }, { stage: 'Kembali', date: '2026-06-19', time: '22:45', done: true } ], photos: ['https://images.unsplash.com/photo-1565552643983-c65d64821a81?w=400&q=80'] }
];

const StatusBadge = ({ status }) => {
  const styles = {
    'Belum berangkat': 'bg-gray-100 text-gray-700 border-gray-200',
    'Dalam perjalanan': 'bg-blue-100 text-blue-700 border-blue-200',
    'Sudah tiba': 'bg-purple-100 text-purple-700 border-purple-200',
    'Dalam ibadah': 'bg-amber-100 text-amber-700 border-amber-200',
    'Kembali': 'bg-indigo-100 text-indigo-700 border-indigo-200',
    'Selesai': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };
  const icon = {
    'Belum berangkat': <Clock className="w-3 h-3" />,
    'Dalam perjalanan': <Plane className="w-3 h-3" />,
    'Sudah tiba': <Hotel className="w-3 h-3" />,
    'Dalam ibadah': <MapPin className="w-3 h-3" />,
    'Kembali': <Plane className="w-3 h-3 transform rotate-180" />,
    'Selesai': <Home className="w-3 h-3" />,
  };
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${styles[status]}`}>
      {icon[status]} {status}
    </span>
  );
};

const TrackerPerjalananPage = () => {
  const { currentUser } = useAuth();
  const { agentId, loading: agentLoading } = useAgentId();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const fileInputRef = useRef(null);

  const fetchTrackerData = async () => {
    if (agentLoading) return;
    setLoading(true);
    try {
      const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(currentUser?.role);
      const filter = isAdmin ? '' : (agentId ? `agen_id = "${agentId}"` : 'id = "none"');
      
      const jamaahs = await pb.collection('nwh_jamaah').getFullList({
        filter,
        sort: '-created',
        $autoCancel: false
      });

      let perjalanans = [];
      try {
        perjalanans = await pb.collection('perjalanan').getFullList({
          $autoCancel: false
        });
      } catch (err) {
        console.warn('Tabel perjalanan belum terbuat atau tidak dapat diakses.');
      }

      const mapped = jamaahs.map(j => {
        const p = perjalanans.find(item => item.jamaah_id === j.id) || {};
        let parsedPhotos = [];
        try {
          if (p.photos) {
            parsedPhotos = typeof p.photos === 'string' ? JSON.parse(p.photos) : p.photos;
          }
        } catch (e) {
          console.error(e);
        }

        return {
          id: j.id,
          perjalanan_id: p.id || null,
          nama: j.nama,
          paket: j.paket || 'Umrah Reguler',
          status: p.status || 'Belum berangkat',
          lokasi: p.lokasi || 'Persiapan',
          tgl_berangkat: p.tanggal_berangkat || j.created || '2026-06-25',
          tgl_kembali: p.tanggal_pulang || j.created || '2026-07-04',
          timeline: [
            { stage: 'Berangkat', date: p.tanggal_berangkat ? new Date(p.tanggal_berangkat).toLocaleDateString('id-ID') : '-', done: !!p.tanggal_berangkat },
            { stage: 'Tiba', date: p.status && p.status !== 'Belum berangkat' && p.status !== 'Dalam perjalanan' ? 'Selesai' : '-', done: p.status && p.status !== 'Belum berangkat' && p.status !== 'Dalam perjalanan' },
            { stage: 'Mulai ibadah', date: p.status === 'Dalam ibadah' || p.status === 'Kembali' || p.status === 'Selesai' ? 'Selesai' : '-', done: p.status === 'Dalam ibadah' || p.status === 'Kembali' || p.status === 'Selesai' },
            { stage: 'Selesai ibadah', date: p.status === 'Kembali' || p.status === 'Selesai' ? 'Selesai' : '-', done: p.status === 'Kembali' || p.status === 'Selesai' },
            { stage: 'Kembali', date: p.status === 'Selesai' ? 'Selesai' : '-', done: p.status === 'Selesai' }
          ],
          photos: parsedPhotos
        };
      });

      setData(mapped);
    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackerData();
  }, [agentId, agentLoading, currentUser]);

  const filteredData = data.filter(item => {
    const matchesSearch = item.nama.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    toast.loading('Mengunggah foto...', { id: 'upload' });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await fetch('/api/collections/nwh_paket/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` },
        body: formData
      });
      if (!uploadRes.ok) throw new Error('Upload failed');
      const uploadData = await uploadRes.json();
      const filePath = uploadData.filePath;

      const updatedPhotos = [...(selectedItem.photos || []), filePath];

      if (selectedItem.perjalanan_id) {
        await pb.collection('perjalanan').update(selectedItem.perjalanan_id, {
          photos: JSON.stringify(updatedPhotos)
        }, { $autoCancel: false });
      } else {
        await pb.collection('perjalanan').create({
          jamaah_id: selectedItem.id,
          photos: JSON.stringify(updatedPhotos),
          status: selectedItem.status,
          lokasi: selectedItem.lokasi
        }, { $autoCancel: false });
      }
      toast.success('Foto berhasil diunggah', { id: 'upload' });
      fetchTrackerData();
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengunggah foto', { id: 'upload' });
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      const getLokasi = (status) => {
        switch (status) {
          case 'Belum berangkat': return 'Persiapan';
          case 'Dalam perjalanan': return 'Penerbangan';
          case 'Sudah tiba': return 'Jeddah';
          case 'Dalam ibadah': return 'Makkah';
          case 'Kembali': return 'Bandara';
          case 'Selesai': return 'Tiba di Indonesia';
          default: return 'Persiapan';
        }
      };

      if (selectedItem.perjalanan_id) {
        await pb.collection('perjalanan').update(selectedItem.perjalanan_id, {
          status: newStatus,
          lokasi: getLokasi(newStatus)
        }, { $autoCancel: false });
      } else {
        await pb.collection('perjalanan').create({
          jamaah_id: selectedItem.id,
          status: newStatus,
          lokasi: getLokasi(newStatus)
        }, { $autoCancel: false });
      }
      toast.success(`Status diperbarui menjadi ${newStatus}`);
      fetchTrackerData();
    } catch (err) {
      console.error(err);
      toast.error('Gagal memperbarui status');
    }
  };

  return (
    <Layout>
      <Helmet><title>Tracker Perjalanan - BOM</title></Helmet>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Tracker Perjalanan Jamaah</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Pantau posisi, status, dan dokumentasi jamaah selama perjalanan ibadah.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-[hsl(var(--border))] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[hsl(var(--muted))]/10">
          <div className="flex gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <input 
                type="text" 
                placeholder="Cari nama jamaah..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
              />
            </div>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
            >
              <option value="all">Semua Status</option>
              <option value="Belum berangkat">Belum berangkat</option>
              <option value="Dalam perjalanan">Dalam perjalanan</option>
              <option value="Sudah tiba">Sudah tiba</option>
              <option value="Dalam ibadah">Dalam ibadah</option>
              <option value="Kembali">Kembali</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[hsl(var(--muted))]/30 text-[hsl(var(--muted-foreground))] text-sm uppercase tracking-wider">
                <th className="p-4 font-bold">Nama Jamaah</th>
                <th className="p-4 font-bold">Paket</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold">Lokasi Saat Ini</th>
                <th className="p-4 font-bold">Jadwal Keberangkatan</th>
                <th className="p-4 font-bold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {filteredData.map(item => (
                <tr key={item.id} className="hover:bg-[hsl(var(--muted))]/10 transition-colors">
                  <td className="p-4 font-bold text-[hsl(var(--secondary))]">{item.nama}</td>
                  <td className="p-4 text-sm text-[hsl(var(--muted-foreground))]">{item.paket}</td>
                  <td className="p-4"><StatusBadge status={item.status} /></td>
                  <td className="p-4 text-sm font-medium flex items-center gap-1.5"><MapPin className="w-4 h-4 text-red-500" /> {item.lokasi}</td>
                  <td className="p-4 text-sm">
                    <div className="flex flex-col">
                      <span>Berangkat: {new Date(item.tgl_berangkat).toLocaleDateString('id-ID')}</span>
                      <span className="text-[hsl(var(--muted-foreground))]">Kembali: {new Date(item.tgl_kembali).toLocaleDateString('id-ID')}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => setSelectedItem(item)}
                      className="px-4 py-2 bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary-foreground))] font-bold rounded-xl hover:bg-[hsl(var(--primary))] hover:text-white transition-colors text-sm"
                    >
                      Detail Tracker
                    </button>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-[hsl(var(--muted-foreground))]">Tidak ada data perjalanan ditemukan</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedItem(null)}>
          <div 
            className="bg-white rounded-3xl w-full max-w-5xl h-[90vh] sm:h-[80vh] overflow-hidden shadow-2xl animate-slide-up flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[hsl(var(--border))] flex justify-between items-center bg-gradient-to-r from-[hsl(var(--secondary))] to-slate-800 text-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center font-bold text-xl">
                  {selectedItem.nama.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold font-serif">{selectedItem.nama}</h2>
                  <p className="text-sm text-white/70">{selectedItem.paket}</p>
                </div>
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row">
              {/* Timeline Sidebar */}
              <div className="w-full lg:w-1/3 bg-[hsl(var(--muted))]/20 border-r border-[hsl(var(--border))] p-6">
                <div className="mb-6">
                  <h3 className="font-bold uppercase text-xs tracking-wider text-[hsl(var(--muted-foreground))] mb-2">Status Saat Ini</h3>
                  <div className="mb-4"><StatusBadge status={selectedItem.status} /></div>
                  <select 
                    value={selectedItem.status}
                    onChange={(e) => handleUpdateStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[hsl(var(--border))] bg-white text-sm"
                  >
                    <option value="Belum berangkat">Belum berangkat</option>
                    <option value="Dalam perjalanan">Dalam perjalanan</option>
                    <option value="Sudah tiba">Sudah tiba</option>
                    <option value="Dalam ibadah">Dalam ibadah</option>
                    <option value="Kembali">Kembali</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                <h3 className="font-bold text-[hsl(var(--secondary))] mb-6 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[hsl(var(--primary))]" /> Timeline Perjalanan
                </h3>
                
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent ml-4">
                  {selectedItem.timeline.map((step, idx) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={`flex items-center justify-center w-4 h-4 rounded-full border-4 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 absolute -left-2 top-1.5 ${step.done ? 'bg-[hsl(var(--primary))] border-white' : 'bg-white border-slate-300'}`}></div>
                      <div className="w-[calc(100%-2rem)] ml-6 p-4 rounded-2xl border border-[hsl(var(--border))] bg-white shadow-sm">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className={`font-bold text-sm ${step.done ? 'text-[hsl(var(--secondary))]' : 'text-[hsl(var(--muted-foreground))]'}`}>{step.stage}</h4>
                          {step.done && <CheckCircle2 className="w-4 h-4 text-[hsl(var(--success))]" />}
                        </div>
                        {step.done ? (
                          <div className="text-xs text-[hsl(var(--muted-foreground))] font-mono">
                            {step.date} • {step.time}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-400 italic">Menunggu update</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Photos Content */}
              <div className="w-full lg:w-2/3 p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-lg text-[hsl(var(--secondary))] flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-[hsl(var(--primary))]" /> Dokumentasi Jamaah
                  </h3>
                  
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bom-btn-primary py-2 px-4 text-sm gap-2"
                  >
                    <Camera className="w-4 h-4" /> Upload Foto
                  </button>
                </div>

                {selectedItem.photos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {selectedItem.photos.map((url, idx) => (
                      <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-[hsl(var(--border))] group relative bg-slate-100">
                        <img 
                          src={url} 
                          alt={`Foto ${idx+1}`} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button className="px-4 py-2 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-xl text-white font-bold text-sm transition-colors">Lihat</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-64 border-2 border-dashed border-[hsl(var(--border))] rounded-3xl flex flex-col items-center justify-center text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))]/10">
                    <ImageIcon className="w-12 h-12 mb-3 text-slate-300" />
                    <p className="font-medium">Belum ada dokumentasi</p>
                    <p className="text-sm mt-1">Upload foto perjalanan jamaah di sini.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default TrackerPerjalananPage;