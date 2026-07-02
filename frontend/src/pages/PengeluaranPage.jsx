import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import ModernModal from '@/pages/ModernUI/components/ModernModal.jsx';
import ModernForm, { FormGroup, FormField, ModernInput } from '@/pages/ModernUI/components/ModernForm.jsx';
import ModernEmptyState from '@/pages/ModernUI/components/ModernEmptyState.jsx';
import ModernLoadingSkeleton from '@/pages/ModernUI/components/ModernLoadingSkeleton.jsx';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { expenseService } from '@/lib/services';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const PengeluaranPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ tanggal: new Date().toISOString().split('T')[0], kategori: '', deskripsi: '', nominal: 0, keterangan: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const records = await expenseService.getAll();
      setData(records);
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
      await expenseService.create(formData);
      toast.success('Pengeluaran berhasil dicatat');
      setIsModalOpen(false);
      fetchData();
    } catch (e) {
      toast.error('Gagal menyimpan data pengeluaran');
    }
  };

  const columns = [
    { header: 'Tanggal', cell: (r) => formatDate(r.tanggal) },
    { header: 'Kategori', cell: (r) => <span className="font-semibold text-[hsl(var(--navy-primary))]">{r.kategori}</span> },
    { header: 'Deskripsi', cell: (r) => r.deskripsi },
    { header: 'Nominal', cell: (r) => <span className="font-bold text-[hsl(var(--ui-danger))]">{formatCurrency(r.nominal)}</span> },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Catatan Pengeluaran</h2>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[hsl(var(--navy-primary))] text-white hover:bg-[hsl(var(--navy-secondary))] shadow-md">
          <Plus className="h-4 w-4 mr-2" /> Catat Pengeluaran
        </Button>
      </div>

      {loading ? (
        <ModernLoadingSkeleton type="table" />
      ) : data.length === 0 ? (
        <ModernCard>
          <ModernEmptyState 
            title="Belum ada pengeluaran tercatat" 
            description="Pengeluaran berhasil dicatat akan otomatis masuk ke laporan keuangan."
            actionButton={
              <Button onClick={() => setIsModalOpen(true)} className="mt-4 bg-[hsl(var(--navy-primary))]">
                <Plus className="h-4 w-4 mr-2" /> Catat Pengeluaran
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
        title="Catat Pengeluaran"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} className="bg-[hsl(var(--navy-primary))]">Simpan Data</Button>
          </>
        }
      >
        <ModernForm onSubmit={handleSubmit}>
          <FormGroup>
            <FormField label="Tanggal Transaksi" required>
              <ModernInput type="date" required value={formData.tanggal} onChange={e => setFormData({...formData, tanggal: e.target.value})} />
            </FormField>
            <FormField label="Kategori" required>
              <Select required value={formData.kategori} onValueChange={v => setFormData({...formData, kategori: v})}>
                <SelectTrigger className="h-11 rounded-xl border-[hsl(var(--border-light))]"><SelectValue placeholder="Pilih Kategori" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Operasional Kantor">Operasional Kantor</SelectItem>
                  <SelectItem value="Hotel Makkah">Hotel Makkah</SelectItem>
                  <SelectItem value="Tiket Pesawat">Tiket Pesawat</SelectItem>
                  <SelectItem value="Muthawwif">Muthawwif</SelectItem>
                  <SelectItem value="Lainnya">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Deskripsi Pengeluaran" required>
              <ModernInput required value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})} placeholder="Contoh: Tiket SV penerbangan umrah..." />
            </FormField>
            <FormField label="Nominal Pengeluaran (Rp)" required>
              <ModernInput type="number" required value={formData.nominal} onChange={e => setFormData({...formData, nominal: parseInt(e.target.value)})} />
            </FormField>
          </FormGroup>
        </ModernForm>
      </ModernModal>
    </Layout>
  );
};

export default PengeluaranPage;