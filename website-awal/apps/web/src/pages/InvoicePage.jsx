import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import ModernBadge from '@/pages/ModernUI/components/ModernBadge.jsx';
import ModernModal from '@/pages/ModernUI/components/ModernModal.jsx';
import ModernForm, { FormGroup, FormField } from '@/pages/ModernUI/components/ModernForm.jsx';
import ModernEmptyState from '@/pages/ModernUI/components/ModernEmptyState.jsx';
import ModernLoadingSkeleton from '@/pages/ModernUI/components/ModernLoadingSkeleton.jsx';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { invoiceService, jamaahService } from '@/lib/services';
import { formatCurrency, generateId } from '@/lib/utils';
import { Plus, Printer } from 'lucide-react';
import { toast } from 'sonner';

const InvoicePage = () => {
  const [data, setData] = useState([]);
  const [jamaah, setJamaah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJamaah, setSelectedJamaah] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invs, jList] = await Promise.all([invoiceService.getAll(), jamaahService.getAll()]);
      setData(invs);
      setJamaah(jList);
    } catch (e) {
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!selectedJamaah) return toast.error('Pilih jamaah terlebih dahulu');
    const j = jamaah.find(x => x.id === selectedJamaah);
    if (!j) return;

    try {
      await invoiceService.create({
        nomor_invoice: generateId('INV'),
        jamaah_id: j.id,
        total_tagihan: j.total_tagihan,
        total_dibayar: j.total_dibayar,
        sisa_tagihan: j.sisa_tagihan,
        status: j.sisa_tagihan <= 0 ? 'Lunas' : (j.total_dibayar > 0 ? 'Sebagian Dibayar' : 'Belum Dibayar')
      });
      toast.success('Invoice berhasil dibuat');
      setIsModalOpen(false);
      fetchData();
    } catch (e) {
      toast.error('Gagal membuat invoice');
    }
  };

  const getStatusVariant = (status) => {
    if (status === 'Lunas') return 'success';
    if (status === 'Sebagian Dibayar') return 'warning';
    return 'danger';
  };

  const columns = [
    { header: 'Nomor Invoice', cell: (r) => <span className="font-semibold text-[hsl(var(--navy-primary))]">{r.nomor_invoice}</span> },
    { header: 'Nama Jamaah', cell: (r) => jamaah.find(j => j.id === r.jamaah_id)?.nama || 'Unknown' },
    { header: 'Total Tagihan', cell: (r) => formatCurrency(r.total_tagihan) },
    { header: 'Sisa Tagihan', cell: (r) => formatCurrency(r.sisa_tagihan) },
    { header: 'Status', cell: (r) => <ModernBadge variant={getStatusVariant(r.status)}>{r.status}</ModernBadge> },
    { header: 'Aksi', cell: (r) => (
      <button onClick={() => toast.info('Mencetak invoice...')} className="p-2 hover:bg-[hsl(var(--bg-light))] rounded-lg text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--navy-primary))] transition-colors">
        <Printer className="w-4 h-4" />
      </button>
    )}
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Manajemen Invoice</h2>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[hsl(var(--navy-primary))] text-white hover:bg-[hsl(var(--navy-secondary))] shadow-md">
          <Plus className="h-4 w-4 mr-2" /> Buat Invoice Baru
        </Button>
      </div>

      {loading ? (
        <ModernLoadingSkeleton type="table" />
      ) : data.length === 0 ? (
        <ModernCard>
          <ModernEmptyState 
            title="Belum ada invoice" 
            description="Buat invoice baru untuk jamaah yang telah terdaftar di sistem."
            actionButton={
              <Button onClick={() => setIsModalOpen(true)} className="mt-4 bg-[hsl(var(--navy-primary))]">
                <Plus className="h-4 w-4 mr-2" /> Buat Invoice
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
        title="Buat Invoice"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleCreate} className="bg-[hsl(var(--navy-primary))]">Buat Dokumen</Button>
          </>
        }
      >
        <ModernForm>
          <FormGroup>
            <FormField label="Pilih Jamaah" required>
              <Select value={selectedJamaah} onValueChange={setSelectedJamaah}>
                <SelectTrigger className="h-11 rounded-xl border-[hsl(var(--border-light))]"><SelectValue placeholder="Pilih Jamaah" /></SelectTrigger>
                <SelectContent>
                  {jamaah.map(j => <SelectItem key={j.id} value={j.id}>{j.nama} - {j.nup}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
          </FormGroup>
        </ModernForm>
      </ModernModal>
    </Layout>
  );
};

export default InvoicePage;