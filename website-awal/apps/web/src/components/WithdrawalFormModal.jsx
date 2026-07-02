import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Banknote } from 'lucide-react';

const formatRp = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value).replace('Rp', 'Rp ');
};

const WithdrawalFormModal = ({ isOpen, onClose, nominalKomisi, onSubmit, isProcessing }) => {
  const [formData, setFormData] = useState({
    nama_agent: '',
    no_rekening: '',
    nama_bank: '',
    atas_nama: '',
    tanggal_pencairan: new Date().toISOString().split('T')[0],
    catatan: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        nama_agent: '',
        no_rekening: '',
        nama_bank: '',
        atas_nama: '',
        tanggal_pencairan: new Date().toISOString().split('T')[0],
        catatan: ''
      });
      setErrors({});
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};

    // Nama Agent validation
    if (!formData.nama_agent.trim()) {
      newErrors.nama_agent = 'Nama agent wajib diisi';
    } else if (formData.nama_agent.trim().length < 3) {
      newErrors.nama_agent = 'Nama agent minimal 3 karakter';
    }

    // Nomor Rekening validation
    if (!formData.no_rekening.trim()) {
      newErrors.no_rekening = 'Nomor rekening wajib diisi';
    } else if (!/^\d+$/.test(formData.no_rekening)) {
      newErrors.no_rekening = 'Nomor rekening hanya boleh berisi angka';
    } else if (formData.no_rekening.length < 10) {
      newErrors.no_rekening = 'Nomor rekening minimal 10 digit';
    }

    // Nama Bank validation
    if (!formData.nama_bank) {
      newErrors.nama_bank = 'Nama bank wajib dipilih';
    }

    // Atas Nama validation
    if (!formData.atas_nama.trim()) {
      newErrors.atas_nama = 'Nama pemilik rekening wajib diisi';
    } else if (formData.atas_nama.trim().length < 3) {
      newErrors.atas_nama = 'Nama pemilik rekening minimal 3 karakter';
    }

    // Tanggal Pencairan validation
    if (!formData.tanggal_pencairan) {
      newErrors.tanggal_pencairan = 'Tanggal pencairan wajib diisi';
    } else {
      const selectedDate = new Date(formData.tanggal_pencairan);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) {
        newErrors.tanggal_pencairan = 'Tanggal pencairan tidak boleh di masa depan';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-serif text-[hsl(var(--secondary))] flex items-center gap-2">
            <Banknote className="w-5 h-5 text-[hsl(var(--form-success))]" />
            Form Pencairan Komisi
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Lengkapi data berikut untuk melakukan pencairan komisi
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          {/* Nama Agent */}
          <div>
            <Label htmlFor="nama_agent" className="bom-label">
              Nama Agent <span className="text-red-500">*</span>
            </Label>
            <Input
              id="nama_agent"
              type="text"
              value={formData.nama_agent}
              onChange={(e) => handleChange('nama_agent', e.target.value)}
              placeholder="Masukkan nama agent"
              className={`bom-input ${errors.nama_agent ? 'border-red-500 focus:ring-red-500' : ''}`}
            />
            {errors.nama_agent && <p className="bom-error">{errors.nama_agent}</p>}
          </div>

          {/* Nomor Rekening */}
          <div>
            <Label htmlFor="no_rekening" className="bom-label">
              Nomor Rekening <span className="text-red-500">*</span>
            </Label>
            <Input
              id="no_rekening"
              type="text"
              value={formData.no_rekening}
              onChange={(e) => handleChange('no_rekening', e.target.value)}
              placeholder="Contoh: 1234567890"
              className={`bom-input ${errors.no_rekening ? 'border-red-500 focus:ring-red-500' : ''}`}
            />
            {errors.no_rekening && <p className="bom-error">{errors.no_rekening}</p>}
          </div>

          {/* Nama Bank */}
          <div>
            <Label htmlFor="nama_bank" className="bom-label">
              Nama Bank <span className="text-red-500">*</span>
            </Label>
            <Select value={formData.nama_bank} onValueChange={(value) => handleChange('nama_bank', value)}>
              <SelectTrigger className={`bom-input ${errors.nama_bank ? 'border-red-500 focus:ring-red-500' : ''}`}>
                <SelectValue placeholder="Pilih bank" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="BCA">BCA</SelectItem>
                <SelectItem value="Mandiri">Mandiri</SelectItem>
                <SelectItem value="BNI">BNI</SelectItem>
                <SelectItem value="BRI">BRI</SelectItem>
                <SelectItem value="CIMB">CIMB Niaga</SelectItem>
                <SelectItem value="Maybank">Maybank</SelectItem>
              </SelectContent>
            </Select>
            {errors.nama_bank && <p className="bom-error">{errors.nama_bank}</p>}
          </div>

          {/* Atas Nama */}
          <div>
            <Label htmlFor="atas_nama" className="bom-label">
              Atas Nama <span className="text-red-500">*</span>
            </Label>
            <Input
              id="atas_nama"
              type="text"
              value={formData.atas_nama}
              onChange={(e) => handleChange('atas_nama', e.target.value)}
              placeholder="Nama pemilik rekening"
              className={`bom-input ${errors.atas_nama ? 'border-red-500 focus:ring-red-500' : ''}`}
            />
            {errors.atas_nama && <p className="bom-error">{errors.atas_nama}</p>}
          </div>

          {/* Nominal Komisi (Read-only) */}
          <div>
            <Label htmlFor="nominal_komisi" className="bom-label">
              Nominal Komisi
            </Label>
            <Input
              id="nominal_komisi"
              type="text"
              value={formatRp(nominalKomisi)}
              readOnly
              className="bom-input bg-gray-50 font-bold text-[hsl(var(--form-success))]"
            />
          </div>

          {/* Tanggal Pencairan */}
          <div>
            <Label htmlFor="tanggal_pencairan" className="bom-label">
              Tanggal Pencairan <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tanggal_pencairan"
              type="date"
              value={formData.tanggal_pencairan}
              onChange={(e) => handleChange('tanggal_pencairan', e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className={`bom-input ${errors.tanggal_pencairan ? 'border-red-500 focus:ring-red-500' : ''}`}
            />
            {errors.tanggal_pencairan && <p className="bom-error">{errors.tanggal_pencairan}</p>}
          </div>

          {/* Catatan (Optional) */}
          <div>
            <Label htmlFor="catatan" className="bom-label">
              Catatan (Opsional)
            </Label>
            <Textarea
              id="catatan"
              value={formData.catatan}
              onChange={(e) => handleChange('catatan', e.target.value)}
              placeholder="Tambahkan catatan jika diperlukan"
              className="bom-input min-h-[80px] resize-none"
              rows={3}
            />
          </div>

          <DialogFooter className="flex gap-3 mt-6">
            <Button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="bom-btn-secondary"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isProcessing}
              className="bom-btn-success"
            >
              {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Cairkan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalFormModal;