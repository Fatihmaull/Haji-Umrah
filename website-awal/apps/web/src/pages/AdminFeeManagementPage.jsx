import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { CheckCircle2, XCircle, CreditCard } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const AdminFeeManagementPage = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFee, setSelectedFee] = useState(null);
  const [actionType, setActionType] = useState(null); // 'approve' | 'reject' | 'paid'
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchFees = async () => {
    setLoading(true);
    try {
      // Fetching from the newly created fee_transactions collection
      const records = await pb.collection('fee_transactions').getFullList({ expand: 'agent_id', sort: '-created', $autoCancel: false });
      setFees(records);
    } catch (error) {
      console.error('Error fetching fees', error);
      toast.error('Gagal mengambil data komisi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFees(); }, []);

  const handleAction = async () => {
    if (!selectedFee) return;
    try {
      let updateData = {};
      if (actionType === 'approve') updateData = { status: 'Approved' };
      if (actionType === 'paid') updateData = { status: 'Paid', tanggal_pencairan: new Date().toISOString() };
      // Note: the schema doesn't explicitly have 'Rejected' in values, but let's assume it was intended or we just delete/ignore. Actually schema says Pending/Approved/Paid. We'll stick to those.
      
      await pb.collection('fee_transactions').update(selectedFee.id, updateData, { $autoCancel: false });
      
      toast.success(`Fee berhasil diperbarui ke ${updateData.status}`);
      setIsModalOpen(false);
      fetchFees();
    } catch (error) {
      toast.error('Gagal memperbarui fee');
    }
  };

  const pendingCount = fees.filter(f => f.status === 'Pending').length;
  const approvedCount = fees.filter(f => f.status === 'Approved').length;
  const paidCount = fees.filter(f => f.status === 'Paid').length;

  return (
    <AdminLayout>
      <Helmet><title>Fee Management - Admin NWH</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Manajemen Pencairan Fee</h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-1">Kelola dan verifikasi permintaan pencairan fee agen.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] border-l-4 border-l-orange-500">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Pending Request</p>
            <h3 className="text-3xl font-bold mt-2">{pendingCount}</h3>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Approved (Siap Cair)</p>
            <h3 className="text-3xl font-bold mt-2">{approvedCount}</h3>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Paid (Bulan Ini)</p>
            <h3 className="text-3xl font-bold mt-2">{paidCount}</h3>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader>
          <CardTitle>Daftar Transaksi Fee</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[hsl(var(--muted))]/30">
                <TableRow className="border-[hsl(var(--border))]">
                  <TableHead className="text-[hsl(var(--foreground))]">ID Agen / Nama</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Bulan</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Nominal Fee</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Rekening</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Status</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Memuat data...</TableCell></TableRow>
                ) : fees.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Tidak ada data fee.</TableCell></TableRow>
                ) : (
                  fees.map(f => (
                    <TableRow key={f.id} className="border-[hsl(var(--border))]">
                      <TableCell className="font-medium">
                        {f.expand?.agent_id?.nama || f.agent_id}
                      </TableCell>
                      <TableCell className="text-center">{new Date(f.bulan).toLocaleString('id-ID', {month: 'short', year: 'numeric'})}</TableCell>
                      <TableCell className="text-right font-semibold text-[hsl(var(--primary))]">Rp {f.nominal_fee.toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-center text-xs text-[hsl(var(--muted-foreground))]">{f.metode} - {f.no_rekening}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={
                          f.status === 'Pending' ? 'text-orange-500 border-orange-500' :
                          f.status === 'Approved' ? 'text-blue-500 border-blue-500' :
                          'text-green-500 border-green-500'
                        }>
                          {f.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {f.status === 'Pending' && (
                            <Button size="sm" variant="outline" className="h-8 border-blue-500 text-blue-500 hover:bg-blue-500/10" onClick={() => { setSelectedFee(f); setActionType('approve'); setIsModalOpen(true); }}>
                              Approve
                            </Button>
                          )}
                          {f.status === 'Approved' && (
                            <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-white" onClick={() => { setSelectedFee(f); setActionType('paid'); setIsModalOpen(true); }}>
                              Mark Paid
                            </Button>
                          )}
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

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-sm bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          <DialogHeader><DialogTitle>Konfirmasi Tindakan</DialogTitle></DialogHeader>
          <div className="py-4">
            Apakah Anda yakin ingin mengubah status fee ini menjadi <strong>{actionType === 'approve' ? 'Approved' : 'Paid'}</strong>?
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button className="bom-btn-primary" onClick={handleAction}>Ya, Lanjutkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </AdminLayout>
  );
};

export default AdminFeeManagementPage;