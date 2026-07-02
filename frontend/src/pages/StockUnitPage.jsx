import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Helmet } from 'react-helmet';
import { ChevronLeft, RefreshCw, User, LogOut, Home } from 'lucide-react';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

const StockUnitPage = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [clusters, setClusters] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState('');
  const [unitTypes, setUnitTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  const unitTypeColors = {
    'Single': { bg: '#FEF3C7', text: '#92400E', icon: '🏠' },
    'Single Premiere': { bg: '#FED7AA', text: '#9A3412', icon: '⭐' },
    'Couple': { bg: '#DBEAFE', text: '#1E40AF', icon: '👥' },
    'Couple Premiere': { bg: '#A5F3FC', text: '#155E75', icon: '💎' },
    'Family': { bg: '#E9D5FF', text: '#6B21A8', icon: '👨‍👩‍👧‍👦' },
    'Signature Family': { bg: '#FECACA', text: '#991B1B', icon: '🏆' }
  };

  useEffect(() => {
    fetchClusters();
  }, []);

  useEffect(() => {
    if (selectedCluster) {
      fetchUnitTypes();
    }
  }, [selectedCluster]);

  const fetchClusters = async () => {
    try {
      const records = await pb.collection('clusters').getFullList({ $autoCancel: false });
      setClusters(records);
      if (records.length > 0) {
        setSelectedCluster(records[0].id);
      }
    } catch (error) {
      toast.error('Gagal memuat data cluster: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnitTypes = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('unit_types').getFullList({
        filter: `cluster_id = "${selectedCluster}"`,
        $autoCancel: false
      });
      setUnitTypes(records);
    } catch (error) {
      toast.error('Gagal memuat data unit: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const totalProsesBooking = unitTypes.reduce((sum, unit) => sum + (unit.proses_booking || 0), 0);
  const totalBelumBooking = unitTypes.reduce((sum, unit) => sum + (unit.belum_booking || 0), 0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <Helmet>
        <title>Stok Unit & Sitemap - PT. Nur Wisata Haramain</title>
        <meta name="description" content="Unit inventory and sitemap management" />
      </Helmet>
      <div className="min-h-screen bg-muted/20">
        <header className="bg-white border-b border-border sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[hsl(var(--green))] rounded-xl flex items-center justify-center">
                  <div className="w-7 h-7 border-3 border-[hsl(var(--gold))] transform rotate-45"></div>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[hsl(var(--navy))]">PT. Nur Wisata Haramain</h1>
                  <p className="text-xs text-muted-foreground">Finance Portal</p>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <User className="h-4 w-4" />
                    {currentUser?.email}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Button>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[hsl(var(--navy))] mb-2">
              Stok Unit & Sitemap
            </h2>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 w-full sm:w-auto">
                  <Select value={selectedCluster} onValueChange={setSelectedCluster}>
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="Pilih Cluster" />
                    </SelectTrigger>
                    <SelectContent>
                      {clusters.map(cluster => (
                        <SelectItem key={cluster.id} value={cluster.id}>
                          {cluster.nama_cluster}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={fetchUnitTypes}
                  variant="outline"
                  className="gap-2 w-full sm:w-auto"
                >
                  <RefreshCw className="h-4 w-4" />
                  Perbarui Data
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-[hsl(var(--blue))] to-[hsl(var(--navy))] text-white">
              <CardHeader>
                <CardTitle className="text-white">Proses Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-5xl font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {totalProsesBooking}
                </p>
                <p className="text-white/80 mt-2">Total unit dalam proses</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-[hsl(var(--green))] to-[hsl(var(--secondary))] text-white">
              <CardHeader>
                <CardTitle className="text-white">Belum di Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-5xl font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {totalBelumBooking}
                </p>
                <p className="text-white/80 mt-2">Unit tersedia</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-muted rounded w-3/4"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-5/6"></div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : unitTypes.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Tidak ada data unit untuk cluster ini</p>
              </div>
            ) : (
              unitTypes.map(unit => {
                const colorScheme = unitTypeColors[unit.nama_tipe] || unitTypeColors['Single'];
                return (
                  <Card key={unit.id} className="border-2 hover:shadow-lg transition-all duration-200">
                    <CardHeader style={{ backgroundColor: colorScheme.bg }}>
                      <CardTitle className="flex items-center gap-2" style={{ color: colorScheme.text }}>
                        <span className="text-2xl">{colorScheme.icon}</span>
                        {unit.nama_tipe}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Proses Booking</span>
                          <span className="text-2xl font-bold text-[hsl(var(--blue))]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {unit.proses_booking || 0}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Belum di Booking</span>
                          <span className="text-2xl font-bold text-[hsl(var(--green))]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {unit.belum_booking || 0}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default StockUnitPage;