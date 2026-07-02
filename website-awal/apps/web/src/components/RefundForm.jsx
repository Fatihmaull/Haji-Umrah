import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

const RefundForm = ({ open, onOpenChange, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nama_pelanggan: '',
    nup: '',
    alasan_ditolak: '',
    tanggal_request: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await pb.collection('refund_requests').create({
        ...formData,
        status: ''
      }, { $autoCancel: false });

      toast.success('Request refund berhasil ditambahkan');
      setFormData({
        nama_pelanggan: '',
        nup: '',
        alasan_ditolak: '',
        tanggal_request: new Date().toISOString().split('T')[0]
      });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Gagal menambahkan request: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Tambah Request Refund</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nama_pelanggan">Nama pelanggan</Label>
            <Input
              id="nama_pelanggan"
              value={formData.nama_pelanggan}
              onChange={(e) => setFormData({ ...formData, nama_pelanggan: e.target.value })}
              required
              className="text-gray-900"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nup">NUP</Label>
            <Input
              id="nup"
              value={formData.nup}
              onChange={(e) => setFormData({ ...formData, nup: e.target.value })}
              required
              className="text-gray-900"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="alasan">Alasan</Label>
            <Textarea
              id="alasan"
              value={formData.alasan_ditolak}
              onChange={(e) => setFormData({ ...formData, alasan_ditolak: e.target.value })}
              rows={3}
              className="text-gray-900"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tanggal">Tanggal request</Label>
            <Input
              id="tanggal"
              type="date"
              value={formData.tanggal_request}
              onChange={(e) => setFormData({ ...formData, tanggal_request: e.target.value })}
              required
              className="text-gray-900"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-[hsl(var(--navy))]">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RefundForm;