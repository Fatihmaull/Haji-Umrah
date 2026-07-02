import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, User, Phone, Mail, Percent, FileCheck, CheckCircle2, XCircle } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Skeleton } from '@/components/ui/skeleton';

const AdminAgentDetailPage = () => {
  const { agentId } = useParams();
  const [agent, setAgent] = useState(null);
  const [jamaahs, setJamaahs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const [agentData, jamaahData, docsData, healthData] = await Promise.all([
          pb.collection('nwh_agents').getOne(agentId, { $autoCancel: false }),
          pb.collection('nwh_jamaah').getFullList({ filter: `agen_id = "${agentId}"`, $autoCancel: false }),
          pb.collection('nwh_jamaah_dokumen').getFullList({ filter: `jamaah_id.agen_id = "${agentId}"`, $autoCancel: false }),
          pb.collection('nwh_jamaah_kesehatan').getFullList({ filter: `jamaah_id.agen_id = "${agentId}"`, $autoCancel: false })
        ]);

        const enrichedJamaah = jamaahData.map(j => {
          const hasDocs = docsData.some(d => d.jamaah_id === j.id);
          const hasHealth = healthData.some(h => h.jamaah_id === j.id);
          
          let score = 0;
          if(j.nama) score += 20;
          if(j.telepon) score += 20;
          if(j.nominal > 0) score += 20;
          if(hasDocs) score += 20;
          if(hasHealth) score += 20;

          return { ...j, completeness: score, hasDocs, hasHealth };
        });

        setAgent(agentData);
        setJamaahs(enrichedJamaah);
      } catch (error) {
        console.error('Error fetching agent details', error);
      } finally {
        setLoading(false);
      }
    };
    if(agentId) fetchDetail();
  }, [agentId]);

  if (loading) return (
    <AdminLayout>
      <div className="p-8 space-y-6"><Skeleton className="h-8 w-40" /><Skeleton className="h-64 w-full" /></div>
    </AdminLayout>
  );

  if (!agent) return (
    <AdminLayout>
      <div className="p-8 text-center text-[hsl(var(--destructive))]">Agen tidak ditemukan.</div>
    </AdminLayout>
  );

  const statusCounts = jamaahs.reduce((acc, j) => {
    acc[j.status] = (acc[j.status] || 0) + 1;
    return acc;
  }, {});

  const totalJamaah = jamaahs.length || 1; // Prevent div by zero
  const closedJamaahs = jamaahs.filter(j => j.status === 'Confirmed' || j.status === 'Completed');
  const conversionRate = ((closedJamaahs.length / jamaahs.length) * 100) || 0;
  const totalRevenue = closedJamaahs.reduce((sum, j) => sum + (j.nominal || 0), 0);

  const CheckIcon = ({ checked }) => checked 
    ? <CheckCircle2 className="w-4 h-4 text-green-500" /> 
    : <XCircle className="w-4 h-4 text-[hsl(var(--destructive))]" />;

  return (
    <AdminLayout>
      <Helmet><title>Detail Agen: {agent.nama}</title></Helmet>
      
      <div className="mb-6 flex items-center gap-4">
        <Link to="/admin/agents" className="p-2 bg-[hsl(var(--muted))] rounded-full hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Detail Agen</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Monitoring komprehensif untuk {agent.nama}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><User className="w-5 h-5 text-[hsl(var(--primary))]" /> Profil Agen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Nama Lengkap</p>
              <p className="font-semibold text-[hsl(var(--foreground))]">{agent.nama}</p>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <p className="text-sm">{agent.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <p className="text-sm">{agent.phone}</p>
            </div>
            <div className="flex items-center gap-3">
              <Percent className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <p className="text-sm">Fee Rate: <span className="font-bold text-[hsl(var(--primary))]">{agent.fee_percentage || 0}%</span></p>
            </div>
            <Badge variant={agent.status === 'Active' ? 'default' : 'secondary'} className="mt-2">
              {agent.status}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><FileCheck className="w-5 h-5 text-[hsl(var(--primary))]" /> Progres Jamaah & Konversi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Pending</span>
                    <span>{statusCounts['Pending'] || 0}</span>
                  </div>
                  <Progress value={((statusCounts['Pending'] || 0) / totalJamaah) * 100} className="h-2 bg-[hsl(var(--muted))]" indicatorClassName="bg-orange-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Confirmed</span>
                    <span>{statusCounts['Confirmed'] || 0}</span>
                  </div>
                  <Progress value={((statusCounts['Confirmed'] || 0) / totalJamaah) * 100} className="h-2 bg-[hsl(var(--muted))]" indicatorClassName="bg-blue-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Completed</span>
                    <span>{statusCounts['Completed'] || 0}</span>
                  </div>
                  <Progress value={((statusCounts['Completed'] || 0) / totalJamaah) * 100} className="h-2 bg-[hsl(var(--muted))]" indicatorClassName="bg-green-500" />
                </div>
              </div>
              
              <div className="flex flex-col justify-center space-y-6">
                <div>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">Conversion Rate (Closing)</p>
                  <div className="text-4xl font-bold text-[hsl(var(--primary))]">{conversionRate.toFixed(1)}%</div>
                  <p className="text-xs mt-1 text-[hsl(var(--muted-foreground))]">{closedJamaahs.length} dari {jamaahs.length} prospek berhasil closing.</p>
                </div>
                <div>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">Total Revenue (Bulan Ini)</p>
                  <div className="text-3xl font-bold text-[hsl(var(--foreground))]">Rp {totalRevenue.toLocaleString('id-ID')}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader>
          <CardTitle className="text-lg">Daftar Jamaah & Kelengkapan Data</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[hsl(var(--muted))]/30">
                <TableRow className="border-[hsl(var(--border))]">
                  <TableHead className="text-[hsl(var(--foreground))]">Nama Jamaah</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Status</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Nominal</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Data Pribadi</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Dokumen</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Medis</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Completeness</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jamaahs.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8">Belum ada data jamaah.</TableCell></TableRow>
                ) : (
                  jamaahs.map(j => (
                    <TableRow key={j.id} className="border-[hsl(var(--border))]">
                      <TableCell className="font-medium">{j.nama}</TableCell>
                      <TableCell className="text-center"><Badge variant="outline">{j.status}</Badge></TableCell>
                      <TableCell className="text-right">Rp {(j.nominal || 0).toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-center"><div className="flex justify-center"><CheckIcon checked={!!j.nama && !!j.telepon} /></div></TableCell>
                      <TableCell className="text-center"><div className="flex justify-center"><CheckIcon checked={j.hasDocs} /></div></TableCell>
                      <TableCell className="text-center"><div className="flex justify-center"><CheckIcon checked={j.hasHealth} /></div></TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-2 justify-center">
                          <Progress value={j.completeness} className="w-16 h-2 bg-[hsl(var(--muted))]" indicatorClassName={j.completeness === 100 ? 'bg-green-500' : 'bg-[hsl(var(--primary))]'} />
                          <span className="text-xs font-semibold">{j.completeness}%</span>
                        </div>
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

export default AdminAgentDetailPage;