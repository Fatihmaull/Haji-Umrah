import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import ModernBadge from '@/pages/ModernUI/components/ModernBadge.jsx';
import ModernModal from '@/pages/ModernUI/components/ModernModal.jsx';
import ModernForm, { FormGroup, FormField, ModernInput } from '@/pages/ModernUI/components/ModernForm.jsx';
import ModernEmptyState from '@/pages/ModernUI/components/ModernEmptyState.jsx';
import ModernLoadingSkeleton from '@/pages/ModernUI/components/ModernLoadingSkeleton.jsx';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { paymentService, jamaahService } from '@/lib/services';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Check, Search } from 'lucide-react';
import { toast } from 'sonner';

const PembayaranPage = () => {
  const [data, setData] = useState([]);
  const [jamaah, setJamaah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ jamaah_id: '', nominal: 0, metode: 'Transfer Bank', tanggal: new Date().toISOString().split('T')[0] });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payments, jList] = await Promise.all([paymentService.getAll(), jamaahService.getAll()]);
      setData(payments);
      setJamaah(jList);
    } catch (e) {
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await paymentService.create({ ...formData, status: 'Menunggu Verifikasi' });
      toast.success('Pembayaran berhasil dicatat');
      setIsModalOpen(false);
      fetchData();
    } catch (e) {
      toast.error('Gagal menyimpan data');
    }
  };

  const handleVerify = async (payment) => {
    try {
      await paymentService.update(payment.id, { status: 'Terverifikasi' });
      
      // Auto-update Jamaah
      const j = jamaah.find(x => x.id === payment.jamaah_id);
      if (j) {
        const newDibayar = (j.total_dibayar || 0) + payment.nominal;
        const newSisa = j.total_tagihan - newDibayar;
        await jamaahService.update(j.id, {
          total_dibayar: newDibayar,
          sisa_tagihan: newSisa,
          status: newSisa <= 0 ? 'Lunas' : 'Cicilan'
        });
      }

      toast.success('Pembayaran terverifikasi');
      fetchData();
    } catch (e) {
      toast.error('Gagal verifikasi pembayaran');
    }
  };

  const getStatusVariant = (status) => {
    if (status === 'Terverifikasi') return 'success';
    if (status === 'Menunggu Verifikasi') return 'warning';
    return 'danger';
  };

  const columns = [
    { header: 'Tanggal', cell: (r) => formatDate(r.tanggal) },
    { header: 'Nama Jamaah', cell: (r) => <span className="font-semibold">{jamaah.find(j => j.id === r.jamaah_id)?.nama || 'Unknown'}</span> },
    { header: 'Nominal', cell: (r) => formatCurrency(r.nominal) },
    { header: 'Metode', cell: (r) => r.metode },
    { header: 'Status', cell: (r) => <ModernBadge variant={getStatusVariant(r.status)}>{r.status}</ModernBadge> },
    { header: 'Aksi', cell: (r) => (
      r.status === 'Menunggu Verifikasi' && (
        <Button size="sm" onClick={() => handleVerify(r)} className="bg-[hsl(var(--ui-success))] text-white hover:bg-[hsl(var(--ui-success))]/90 shadow-sm h-8 rounded-lg">
          <Check className="w-4 h-4 mr-1.5" /> Verifikasi
        </Button>
      )
    )}
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Catatan Pembayaran</h2>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[hsl(var(--navy-primary))] text-white hover:bg-[hsl(var(--navy-secondary))] shadow-md">
          <Plus className="h-4 w-4 mr-2" /> Catat Pembayaran
        </Button>
      </div>

      {loading ? (
        <ModernLoadingSkeleton type="table" />
      ) : data.length === 0 ? (
        <ModernCard>
          <ModernEmptyState 
            title="Belum ada pembayaran tercatat" 
            description="Tambahkan pembayaran pertama untuk mulai mencatat transaksi masuk."
            actionButton={
              <Button onClick={() => setIsModalOpen(true)} className="mt-4 bg-[hsl(var(--navy-primary))]">
                <Plus className="h-4 w-4 mr-2" /> Catat Pembayaran
              </Button>
            }
          />
        </ModernCard>
      ) : (
        <ModernTable columns={columns} data={data} />
      )}

      <ModernModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Catat Pembayaran"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} className="bg-[hsl(var(--navy-primary))]">Simpan Data</Button>
          </>
        }
      >
        <ModernForm onSubmit={handleSubmit}>
          <FormGroup>
            <FormField label="Pilih Jamaah" required>
              <Select required value={formData.jamaah_id} onValueChange={v => setFormData({...formData, jamaah_id: v})}>
                <SelectTrigger className="h-11 rounded-xl border-[hsl(var(--border-light))]"><SelectValue placeholder="Pilih Jamaah" /></SelectTrigger>
                <SelectContent>
                  {jamaah.map(j => <SelectItem key={j.id} value={j.id}>{j.nama} - {j.status}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Nominal Pembayaran (Rp)" required>
              <ModernInput type="number" required value={formData.nominal} onChange={e => setFormData({...formData, nominal: parseInt(e.target.value)})} />
            </FormField>
            <FormField label="Metode Pembayaran" required>
              <Select required value={formData.metode} onValueChange={v => setFormData({...formData, metode: v})}>
                <SelectTrigger className="h-11 rounded-xl border-[hsl(var(--border-light))]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Transfer Bank">Transfer Bank</SelectItem>
                  <SelectItem value="Tunai">Tunai</SelectItem>
                  <SelectItem value="Cek">Cek</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Tanggal Pembayaran" required>
              <ModernInput type="date" required value={formData.tanggal} onChange={e => setFormData({...formData, tanggal: e.target.value})} />
            </FormField>
          </FormGroup>
        </ModernForm>
      </ModernModal>
    </Layout>
  );
};

export default PembayaranPage;