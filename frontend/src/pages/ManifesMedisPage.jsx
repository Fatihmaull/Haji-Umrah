import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Stethoscope, Baby, AlertTriangle, FileText, Accessibility } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';

// (H5) Gunakan base URL dari env (bukan hardcoded localhost:5000 yang gagal di production).
const API_BASE = (import.meta.env.VITE_API_URL || '') + '/api';

const ManifesMedisPage = () => {
  const [jamaahList, setJamaahList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterKloter, setFilterKloter] = useState('Semua');
  const [filterSpecial, setFilterSpecial] = useState('Semua');
  const [kloterList, setKloterList] = useState([]);

  // Stats
  const [stats, setStats] = useState({
    totalSpecial: 0,
    kursiRoda: 0,
    hamil: 0,
    rawatJalan: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = pb.authStore.token;
      const res = await fetch(`${API_BASE}/collections/nwh_jamaah/records`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      const list = data.items || [];
      setJamaahList(list);

      // Collect unique kloter/paket
      const kloters = [...new Set(list.map(j => j.paket).filter(Boolean))];
      setKloterList(kloters);

      // Compute stats
      const kursiRoda = list.filter(j => j.butuh_kursi_roda).length;
      const hamil = list.filter(j => j.ibu_hamil).length;
      const rawatJalan = list.filter(j => j.butuh_rawat_jalan).length;
      const totalSpecial = list.filter(j => j.butuh_kursi_roda || j.ibu_hamil || j.butuh_rawat_jalan || j.catatan_medis_khusus).length;
      setStats({ totalSpecial, kursiRoda, hamil, rawatJalan });
    } catch (e) {
      toast.error('Gagal memuat manifes medis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = jamaahList.filter(j => {
    const matchSearch = !search ||
      (j.nama && j.nama.toLowerCase().includes(search.toLowerCase())) ||
      (j.nup && j.nup.includes(search));
    const matchKloter = filterKloter === 'Semua' || j.paket === filterKloter;
    let matchSpecial = true;
    if (filterSpecial === 'Kursi Roda') matchSpecial = !!j.butuh_kursi_roda;
    else if (filterSpecial === 'Ibu Hamil') matchSpecial = !!j.ibu_hamil;
    else if (filterSpecial === 'Rawat Jalan') matchSpecial = !!j.butuh_rawat_jalan;
    else if (filterSpecial === 'Berkebutuhan Khusus') {
      matchSpecial = !!(j.butuh_kursi_roda || j.ibu_hamil || j.butuh_rawat_jalan || j.catatan_medis_khusus);
    }
    return matchSearch && matchKloter && matchSpecial;
  });

  const handleExport = () => {
    const header = ['NUP', 'Nama', 'Paket/Kloter', 'Usia', 'Gol. Darah', 'Kursi Roda', 'Ibu Hamil', 'Rawat Jalan', 'Catatan Medis'];
    const rows = filtered.map(j => [
      j.nup || '',
      j.nama || '',
      j.paket || '',
      j.usia || '',
      j.golongan_darah || '',
      j.butuh_kursi_roda ? 'Ya' : 'Tidak',
      j.ibu_hamil ? 'Ya' : 'Tidak',
      j.butuh_rawat_jalan ? 'Ya' : 'Tidak',
      j.catatan_medis_khusus || '',
    ]);
    const csv = [header, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manifes-medis-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export CSV berhasil!');
  };

  return (
    <AdminLayout>
      <Helmet><title>Manifes Medis — Admin NWH</title></Helmet>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Manifes Medis Jamaah</h1>
          <p className="text-gray-500 mt-1">Rekap kebutuhan medis khusus per jamaah dan kloter untuk tim logistik.</p>
        </div>
        <Button className="bom-btn-primary flex items-center gap-2" onClick={handleExport}>
          <FileText className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-2xl flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.totalSpecial}</p>
            <p className="text-xs text-gray-500 mt-0.5">Berkebutuhan Khusus</p>
          </div>
        </div>
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">♿</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.kursiRoda}</p>
            <p className="text-xs text-gray-500 mt-0.5">Butuh Kursi Roda</p>
          </div>
        </div>
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-pink-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">🤰</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.hamil}</p>
            <p className="text-xs text-gray-500 mt-0.5">Ibu Hamil</p>
          </div>
        </div>
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.rawatJalan}</p>
            <p className="text-xs text-gray-500 mt-0.5">Rawat Jalan</p>
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="admin-card p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input className="pl-10" placeholder="Cari NUP atau Nama Jamaah..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterKloter} onValueChange={setFilterKloter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter Kloter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Kloter</SelectItem>
              {kloterList.map(k => (
                <SelectItem key={k} value={k}>{k}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterSpecial} onValueChange={setFilterSpecial}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Filter Kebutuhan Khusus" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Jamaah</SelectItem>
              <SelectItem value="Berkebutuhan Khusus">Berkebutuhan Khusus</SelectItem>
              <SelectItem value="Kursi Roda">Butuh Kursi Roda</SelectItem>
              <SelectItem value="Ibu Hamil">Ibu Hamil</SelectItem>
              <SelectItem value="Rawat Jalan">Rawat Jalan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto rounded-[var(--radius-md)] border">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>NUP</TableHead>
                <TableHead>Nama Jamaah</TableHead>
                <TableHead>Paket / Kloter</TableHead>
                <TableHead className="text-center">Usia</TableHead>
                <TableHead className="text-center">Gol. Darah</TableHead>
                <TableHead className="text-center">Kursi Roda</TableHead>
                <TableHead className="text-center">Ibu Hamil</TableHead>
                <TableHead className="text-center">Rawat Jalan</TableHead>
                <TableHead>Catatan Medis</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-400">Memuat data...</TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-400">
                    Tidak ada jamaah dengan kriteria ini.
                  </TableCell>
                </TableRow>
              ) : filtered.map(j => {
                const hasSpecial = j.butuh_kursi_roda || j.ibu_hamil || j.butuh_rawat_jalan || j.catatan_medis_khusus;
                return (
                  <TableRow key={j.id} className={hasSpecial ? 'bg-amber-50/40' : ''}>
                    <TableCell className="font-mono text-sm">{j.nup}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{j.nama}</span>
                        {hasSpecial && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{j.paket || '-'}</TableCell>
                    <TableCell className="text-center text-sm">{j.usia || '-'}</TableCell>
                    <TableCell className="text-center">
                      {j.golongan_darah ? (
                        <span className="inline-block bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                          {j.golongan_darah}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {j.butuh_kursi_roda
                        ? <span className="text-xl">♿</span>
                        : <span className="text-gray-300 text-xs">-</span>
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {j.ibu_hamil
                        ? <span className="text-xl">🤰</span>
                        : <span className="text-gray-300 text-xs">-</span>
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {j.butuh_rawat_jalan
                        ? <span className="inline-block bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">Ya</span>
                        : <span className="text-gray-300 text-xs">-</span>
                      }
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      {j.catatan_medis_khusus ? (
                        <p className="text-xs text-gray-600 truncate" title={j.catatan_medis_khusus}>
                          {j.catatan_medis_khusus}
                        </p>
                      ) : (
                        <span className="text-gray-300 text-xs">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500">
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{jamaahList.length}</strong> jamaah
          </p>
          <p className="text-xs text-amber-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Baris berwarna kuning menandakan jamaah berkebutuhan khusus
          </p>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ManifesMedisPage;
