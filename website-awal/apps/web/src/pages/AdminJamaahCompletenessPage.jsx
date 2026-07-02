import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, XCircle, BellRing, Filter } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const AdminJamaahCompletenessPage = () => {
  const [jamaahs, setJamaahs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAgent, setFilterAgent] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [jamaahRes, docsRes, healthRes] = await Promise.all([
          pb.collection('nwh_jamaah').getFullList({ expand: 'agen_id', $autoCancel: false }),
          pb.collection('nwh_jamaah_dokumen').getFullList({ $autoCancel: false }),
          pb.collection('nwh_jamaah_kesehatan').getFullList({ $autoCancel: false })
        ]);

        const enriched = jamaahRes.map(j => {
          const hasDocs = docsRes.some(d => d.jamaah_id === j.id);
          const hasHealth = healthRes.some(h => h.jamaah_id === j.id);
          
          const criteria = {
            personal: !!j.nama && !!j.email,
            contact: !!j.telepon && !!j.alamat,
            payment: (j.nominal || 0) > 0,
            docs: hasDocs,
            medical: hasHealth
          };

          let score = Object.values(criteria).filter(Boolean).length * 20;

          return { ...j, criteria, score };
        });

        setJamaahs(enriched);
      } catch (error) {
        console.error('Error fetching completeness', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRequestDoc = (jamaah) => {
    toast.success(`Notifikasi permintaan dokumen dikirim ke agen untuk jamaah ${jamaah.nama}`);
  };

  const filteredJamaah = jamaahs.filter(j => filterAgent ? j.agen_id === filterAgent : true);
  
  // Extract unique agents for filter dropdown
  const uniqueAgents = [...new Map(jamaahs.filter(j=>j.expand?.agen_id).map(item => [item.agen_id, item.expand?.agen_id?.nama])).entries()];

  const IconRender = ({ ok }) => ok ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-[hsl(var(--destructive))] mx-auto" />;

  return (
    <AdminLayout>
      <Helmet><title>Kelengkapan Data Jamaah - Admin NWH</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Kelengkapan Data Jamaah</h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-1">Monitor status dokumen, medis, dan data pribadi jamaah secara terpusat.</p>
      </div>

      <div className="flex justify-end mb-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
          <select 
            className="pl-9 pr-4 py-2 rounded-xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-sm appearance-none outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
            value={filterAgent}
            onChange={(e) => setFilterAgent(e.target.value)}
          >
            <option value="">Semua Agen</option>
            {uniqueAgents.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </div>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[hsl(var(--muted))]/30">
                <TableRow className="border-[hsl(var(--border))]">
                  <TableHead className="text-[hsl(var(--foreground))]">Nama Jamaah</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))]">Agen</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Personal</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Kontak</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Payment</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Dokumen</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Medis</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center w-32">Progress</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-8">Memuat data...</TableCell></TableRow>
                ) : filteredJamaah.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-8">Tidak ada data.</TableCell></TableRow>
                ) : (
                  filteredJamaah.map(j => (
                    <TableRow key={j.id} className="border-[hsl(var(--border))]">
                      <TableCell className="font-medium">{j.nama}</TableCell>
                      <TableCell className="text-xs text-[hsl(var(--muted-foreground))]">{j.expand?.agen_id?.nama || 'Unknown'}</TableCell>
                      <TableCell><IconRender ok={j.criteria.personal} /></TableCell>
                      <TableCell><IconRender ok={j.criteria.contact} /></TableCell>
                      <TableCell><IconRender ok={j.criteria.payment} /></TableCell>
                      <TableCell><IconRender ok={j.criteria.docs} /></TableCell>
                      <TableCell><IconRender ok={j.criteria.medical} /></TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs font-bold">{j.score}%</span>
                          <Progress value={j.score} className="h-1.5 w-full bg-[hsl(var(--muted))]" indicatorClassName={j.score === 100 ? 'bg-green-500' : 'bg-[hsl(var(--primary))]'} />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {j.score < 100 && (
                          <Button size="sm" variant="outline" className="h-8 border-orange-500 text-orange-500 hover:bg-orange-500/10 text-xs" onClick={() => handleRequestDoc(j)}>
                            <BellRing className="w-3 h-3 mr-1" /> Request
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminJamaahCompletenessPage;