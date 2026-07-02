import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout.jsx';
import { AreaChart, Area, XAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Search, MapPin, Phone, Mail, X, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext.jsx';

// Semantic Stage Configuration
const STAGES = [
  { id: 'prospek', title: 'Prospek', color: 'bg-[hsl(var(--pipeline-prospek))]', text: 'text-[hsl(var(--pipeline-prospek))]', border: 'border-[hsl(var(--pipeline-prospek))]' },
  { id: 'negosiasi', title: 'Negosiasi', color: 'bg-[hsl(var(--pipeline-negosiasi))]', text: 'text-[hsl(var(--pipeline-negosiasi))]', border: 'border-[hsl(var(--pipeline-negosiasi))]' },
  { id: 'akad', title: 'Akad', color: 'bg-[hsl(var(--pipeline-akad))]', text: 'text-[hsl(var(--pipeline-akad))]', border: 'border-[hsl(var(--pipeline-akad))]' },
  { id: 'dp', title: 'DP', color: 'bg-[hsl(var(--pipeline-dp))]', text: 'text-[hsl(var(--pipeline-dp))]', border: 'border-[hsl(var(--pipeline-dp))]' },
  { id: 'lunas', title: 'Lunas', color: 'bg-[hsl(var(--pipeline-lunas))]', text: 'text-[hsl(var(--pipeline-lunas))]', border: 'border-[hsl(var(--pipeline-lunas))]' }
];

// Mock Data
const MOCK_DATA = [
  { id: '1', nama: 'Budi Santoso', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-15', stage: 'prospek', telepon: '081234567890', email: 'budi@example.com', lokasi: 'Jakarta Selatan' },
  { id: '2', nama: 'Siti Aminah', paket: 'Umrah Plus Turki', tanggal: '2026-06-14', stage: 'prospek', telepon: '081234567891', email: 'siti@example.com', lokasi: 'Bandung' },
  { id: '3', nama: 'Andi Wijaya', paket: 'Umrah VIP 12 Hari', tanggal: '2026-06-12', stage: 'negosiasi', telepon: '081234567892', email: 'andi@example.com', lokasi: 'Surabaya' },
  { id: '4', nama: 'Dewi Lestari', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-10', stage: 'negosiasi', telepon: '081234567893', email: 'dewi@example.com', lokasi: 'Semarang' },
  { id: '5', nama: 'Rudi Hermawan', paket: 'Umrah Plus Dubai', tanggal: '2026-06-09', stage: 'akad', telepon: '081234567894', email: 'rudi@example.com', lokasi: 'Medan' },
  { id: '6', nama: 'Sri Rahayu', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-08', stage: 'akad', telepon: '081234567895', email: 'sri@example.com', lokasi: 'Makassar' },
  { id: '7', nama: 'Hendro Siswanto', paket: 'Umrah VIP 12 Hari', tanggal: '2026-06-05', stage: 'dp', telepon: '081234567896', email: 'hendro@example.com', lokasi: 'Palembang' },
  { id: '8', nama: 'Yuni Astuti', paket: 'Umrah Plus Turki', tanggal: '2026-06-04', stage: 'dp', telepon: '081234567897', email: 'yuni@example.com', lokasi: 'Denpasar' },
  { id: '9', nama: 'Bambang Supriyanto', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-02', stage: 'lunas', telepon: '081234567898', email: 'bambang@example.com', lokasi: 'Balikpapan' },
  { id: '10', nama: 'Nina Marlina', paket: 'Umrah VIP 12 Hari', tanggal: '2026-06-01', stage: 'lunas', telepon: '081234567899', email: 'nina@example.com', lokasi: 'Malang' },
  { id: '11', nama: 'Iwan Setiawan', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-18', stage: 'prospek', telepon: '081234567800', email: 'iwan@example.com', lokasi: 'Yogyakarta' },
  { id: '12', nama: 'Lina Marlina', paket: 'Umrah Plus Dubai', tanggal: '2026-06-17', stage: 'prospek', telepon: '081234567801', email: 'lina@example.com', lokasi: 'Solo' },
  { id: '13', nama: 'Joko Widodo', paket: 'Umrah VIP 12 Hari', tanggal: '2026-06-16', stage: 'negosiasi', telepon: '081234567802', email: 'joko@example.com', lokasi: 'Bogor' },
  { id: '14', nama: 'Rina Nose', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-11', stage: 'akad', telepon: '081234567803', email: 'rina@example.com', lokasi: 'Depok' },
  { id: '15', nama: 'Ahmad Dhani', paket: 'Umrah Plus Turki', tanggal: '2026-06-07', stage: 'dp', telepon: '081234567804', email: 'ahmad@example.com', lokasi: 'Tangerang' },
  { id: '16', nama: 'Sule', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-06-06', stage: 'dp', telepon: '081234567805', email: 'sule@example.com', lokasi: 'Bekasi' },
  { id: '17', nama: 'Andre Taulany', paket: 'Umrah VIP 12 Hari', tanggal: '2026-06-03', stage: 'lunas', telepon: '081234567806', email: 'andre@example.com', lokasi: 'Cirebon' },
  { id: '18', nama: 'Raffi Ahmad', paket: 'Umrah Plus Dubai', tanggal: '2026-05-30', stage: 'lunas', telepon: '081234567807', email: 'raffi@example.com', lokasi: 'Pekanbaru' },
  { id: '19', nama: 'Ariel Noah', paket: 'Umrah Reguler 9 Hari', tanggal: '2026-05-28', stage: 'lunas', telepon: '081234567808', email: 'ariel@example.com', lokasi: 'Banjarmasin' },
  { id: '20', nama: 'Bunga Citra', paket: 'Umrah Plus Turki', tanggal: '2026-05-25', stage: 'lunas', telepon: '081234567809', email: 'bunga@example.com', lokasi: 'Padang' }
];

const PipelinePenjualanPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(MOCK_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.nama.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || item.paket.includes(selectedFilter);
    return matchesSearch && matchesFilter;
  });

  const funnelData = STAGES.map(stage => ({
    name: stage.title,
    count: items.filter(i => i.stage === stage.id).length
  }));

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
      e.target.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnd = (e) => {
    setDraggedId(null);
    setDragOverStage(null);
    e.target.classList.remove('opacity-50');
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = () => {
    setDragOverStage(null);
  };

  const handleDrop = (e, stageId) => {
    e.preventDefault();
    setDragOverStage(null);
    
    if (!draggedId) return;

    const item = items.find(i => i.id === draggedId);
    if (item && item.stage !== stageId) {
      setItems(prev => prev.map(i => i.id === draggedId ? { ...i, stage: stageId } : i));
      const stageName = STAGES.find(s => s.id === stageId)?.title;
      toast.success(`${item.nama} dipindahkan ke ${stageName}`);
    }
  };

  const openModal = (item) => {
    setSelectedItem(item);
  };

  return (
    <Layout>
      <Helmet><title>Pipeline Penjualan - BOM</title></Helmet>

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Pipeline Penjualan</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Kelola alur konversi prospek jamaah melalui tahapan kanban.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => navigate('/admin-dashboard')}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[#A855F7] text-white rounded-xl hover:brightness-110 hover:shadow-md transition-all duration-200 w-full sm:w-auto"
            >
              <Shield className="w-5 h-5" />
              <span className="font-medium">Admin Dashboard</span>
            </button>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <input 
              type="text" 
              placeholder="Cari jamaah..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm transition-shadow"
            />
          </div>
          <select 
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
          >
            <option value="all">Semua Paket</option>
            <option value="Reguler">Umrah Reguler</option>
            <option value="VIP">Umrah VIP</option>
            <option value="Plus">Umrah Plus</option>
          </select>
        </div>
      </div>

      {/* Stats & Funnel Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="lg:col-span-1 bg-[hsl(var(--card))] rounded-3xl p-6 border border-[hsl(var(--border))] shadow-sm flex flex-col justify-center">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))] mb-4">Total Prospek Aktif</h3>
          <p className="text-5xl font-bold text-[hsl(var(--secondary))] mb-2">{items.length}</p>
          <div className="flex items-center gap-2 text-sm text-[hsl(var(--success))] font-medium">
            <span className="flex w-2 h-2 rounded-full bg-[hsl(var(--success))]"></span>
            Tingkat Konversi {(items.filter(i => i.stage === 'lunas').length / items.length * 100).toFixed(1)}%
          </div>
        </div>
        
        <div className="lg:col-span-3 bg-[hsl(var(--card))] rounded-3xl p-6 border border-[hsl(var(--border))] shadow-sm h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
              <Tooltip 
                contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                itemStyle={{color: 'hsl(var(--secondary))', fontWeight: 'bold'}}
              />
              <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto custom-scrollbar pb-8">
        <div className="flex gap-6 min-w-max min-h-[600px] h-[calc(100vh-320px)] items-start">
          {STAGES.map(stage => {
            const stageItems = filteredItems.filter(i => i.stage === stage.id);
            const isOver = dragOverStage === stage.id;
            
            return (
              <div 
                key={stage.id}
                className={`flex-shrink-0 w-80 flex flex-col h-full max-h-full bg-[hsl(var(--muted))]/30 rounded-3xl border ${isOver ? `border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5 shadow-inner` : 'border-[hsl(var(--border))]'} transition-all duration-200`}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, stage.id)}
              >
                {/* Column Header */}
                <div className="p-4 flex items-center justify-between border-b border-[hsl(var(--border))] bg-white/50 rounded-t-3xl">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${stage.color}`}></span>
                    <h3 className="font-bold text-[hsl(var(--secondary))]">{stage.title}</h3>
                  </div>
                  <span className="bg-white px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]">
                    {stageItems.length}
                  </span>
                </div>
                
                {/* Column Content */}
                <div className="flex-1 p-3 overflow-y-auto custom-scrollbar flex flex-col gap-3">
                  {stageItems.map(item => (
                    <div 
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => openModal(item)}
                      className="bg-white p-4 rounded-2xl border border-[hsl(var(--border))] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all cursor-grab active:cursor-grabbing group relative"
                    >
                      <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl ${stage.color}`}></div>
                      <div className="mb-2">
                        <h4 className="font-bold text-[hsl(var(--secondary))] text-sm mb-1">{item.nama}</h4>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] line-clamp-1">{item.paket}</p>
                      </div>
                      <div className="flex items-center justify-between mt-4 text-xs font-medium text-[hsl(var(--muted-foreground))]">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {item.lokasi.split(' ')[0]}</span>
                        <span>{new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </div>
                  ))}
                  
                  {stageItems.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-[hsl(var(--border))] rounded-2xl flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm">
                      Drop ke sini
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedItem(null)}>
          <div 
            className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[hsl(var(--border))] flex justify-between items-center bg-[hsl(var(--muted))]/30">
              <h2 className="text-xl font-bold font-serif text-[hsl(var(--secondary))]">Detail Prospek</h2>
              <button onClick={() => setSelectedItem(null)} className="p-2 hover:bg-white rounded-full transition-colors">
                <X className="w-5 h-5 text-[hsl(var(--muted-foreground))]" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[hsl(var(--primary))]/10 flex items-center justify-center text-[hsl(var(--primary))] text-2xl font-bold">
                  {selectedItem.nama.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[hsl(var(--secondary))]">{selectedItem.nama}</h3>
                  <div className={`inline-flex px-2 py-0.5 mt-1 rounded-full text-xs font-bold border ${STAGES.find(s => s.id === selectedItem.stage)?.color.replace('bg-', 'bg-').replace('[', '[').replace(']', ']/10')} ${STAGES.find(s => s.id === selectedItem.stage)?.text} ${STAGES.find(s => s.id === selectedItem.stage)?.border.replace('border-', 'border-').replace('[', '[').replace(']', ']/20')}`}>
                    {STAGES.find(s => s.id === selectedItem.stage)?.title}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-[hsl(var(--muted))]/20 rounded-2xl border border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Paket Diminati</p>
                  <p className="font-medium text-sm">{selectedItem.paket}</p>
                </div>
                <div className="p-4 bg-[hsl(var(--muted))]/20 rounded-2xl border border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Tanggal Masuk</p>
                  <p className="font-medium text-sm">{new Date(selectedItem.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-[hsl(var(--muted))]/50 transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Nomor Telepon</p>
                    <p className="font-medium text-sm">{selectedItem.telepon}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-[hsl(var(--muted))]/50 transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Email</p>
                    <p className="font-medium text-sm">{selectedItem.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-[hsl(var(--muted))]/50 transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Lokasi</p>
                    <p className="font-medium text-sm">{selectedItem.lokasi}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-[hsl(var(--border))] flex justify-end gap-3 bg-[hsl(var(--muted))]/10">
              <button className="bom-btn-outline" onClick={() => setSelectedItem(null)}>Tutup</button>
              <button className="bom-btn-primary" onClick={() => {
                toast.success('Pesan WhatsApp disiapkan');
                setSelectedItem(null);
              }}>Hubungi via WA</button>
            </div>
          </div>
        </div>
      )}

    </Layout>
  );
};

export default PipelinePenjualanPage;