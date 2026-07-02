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
import { jamaahService } from '@/lib/services';
import { formatCurrency, calculateStatus } from '@/lib/utils';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const DataJamaahPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({ nama: '', nup: '', paket: '', total_tagihan: 0, total_dibayar: 0 });
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const records = await jamaahService.getAll();
      setData(records);
    } catch (error) {
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        sisa_tagihan: formData.total_tagihan - formData.total_dibayar,
        status: calculateStatus(formData.total_dibayar, formData.total_tagihan)
      };
      
      if (editId) {
        await jamaahService.update(editId, payload);
        toast.success('Data jamaah berhasil diperbarui');
      } else {
        await jamaahService.create(payload);
        toast.success('Jamaah berhasil ditambahkan');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Gagal menyimpan ke database');
    }
  };

  const executeDelete = async () => {
    try {
      await jamaahService.delete(deleteId);
      toast.success('Data jamaah berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      toast.error('Gagal menghapus data');
    }
  };

  const getStatusVariant = (status) => {
    if (status === 'Lunas') return 'success';
    if (status === 'Cicilan') return 'warning';
    return 'danger';
  };

  const columns = [
    { header: 'Nama', cell: (r) => <span className="font-semibold">{r.nama}</span> },
    { header: 'NUP', cell: (r) => r.nup },
    { header: 'Paket', cell: (r) => r.paket },
    { header: 'Total Tagihan', cell: (r) => formatCurrency(r.total_tagihan) },
    { header: 'Sisa Tagihan', cell: (r) => formatCurrency(r.sisa_tagihan) },
    { header: 'Status', cell: (r) => <ModernBadge variant={getStatusVariant(r.status)}>{r.status}</ModernBadge> },
    { header: 'Aksi', cell: (r) => (
      <div className="flex gap-2">
        <button onClick={() => { setEditId(r.id); setFormData(r); setIsModalOpen(true); }} className="p-2 hover:bg-[hsl(var(--bg-light))] rounded-lg text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--navy-primary))] transition-colors">
          <Edit className="w-4 h-4" />
        </button>
        <button onClick={() => setDeleteId(r.id)} className="p-2 hover:bg-rose-50 rounded-lg text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--ui-danger))] transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )}
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Data Jamaah</h2>
        <Button onClick={() => { setEditId(null); setFormData({nama:'', nup:'', paket:'', total_tagihan:0, total_dibayar:0}); setIsModalOpen(true); }} className="bg-[hsl(var(--navy-primary))] text-white hover:bg-[hsl(var(--navy-secondary))] shadow-md">
          <Plus className="h-4 w-4 mr-2" /> Tambah Jamaah
        </Button>
      </div>

      {loading ? (
        <ModernLoadingSkeleton type="table" />
      ) : data.length === 0 ? (
        <ModernCard>
          <ModernEmptyState 
            title="Belum ada data jamaah" 
            description="Tambahkan jamaah pertama untuk mulai mencatat pembayaran."
            actionButton={
              <Button onClick={() => setIsModalOpen(true)} className="mt-4 bg-[hsl(var(--navy-primary))]">
                <Plus className="h-4 w-4 mr-2" /> Tambah Jamaah
              </Button>
            }
          />
        </ModernCard>
      ) : (
        <ModernTable columns={columns} data={data} />
      )}

      {/* Form Modal */}
      <ModernModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editId ? 'Edit Jamaah' : 'Tambah Jamaah'}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} className="bg-[hsl(var(--navy-primary))]">Simpan</Button>
          </>
        }
      >
        <ModernForm id="jamaah-form" onSubmit={handleSubmit}>
          <FormGroup>
            <FormField label="Nama Lengkap" required>
              <ModernInput required value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} placeholder="Masukkan nama..." />
            </FormField>
            <FormField label="Nomor Urut Pendaftaran (NUP)" required>
              <ModernInput required value={formData.nup} onChange={e => setFormData({...formData, nup: e.target.value})} placeholder="Misal: NUP-001" />
            </FormField>
            <FormField label="Paket" required>
              <Select required value={formData.paket} onValueChange={v => setFormData({...formData, paket: v})}>
                <SelectTrigger className="h-11 rounded-xl border-[hsl(var(--border-light))]"><SelectValue placeholder="Pilih Paket" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Reguler">Reguler</SelectItem>
                  <SelectItem value="Plus">Plus</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Total Tagihan (Rp)" required>
              <ModernInput type="number" required value={formData.total_tagihan} onChange={e => setFormData({...formData, total_tagihan: parseInt(e.target.value)})} />
            </FormField>
            <FormField label="Total Dibayar Awal (Rp)">
              <ModernInput type="number" value={formData.total_dibayar} onChange={e => setFormData({...formData, total_dibayar: parseInt(e.target.value)})} />
            </FormField>
          </FormGroup>
        </ModernForm>
      </ModernModal>

      {/* Delete Confirm Modal */}
      <ModernModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus jamaah ini? Data yang terhapus tidak dapat dikembalikan."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="destructive" onClick={executeDelete}>Hapus Data</Button>
          </>
        }
      />
    </Layout>
  );
};

export default DataJamaahPage;