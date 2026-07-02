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
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0
  }).format(value).replace('Rp', 'Rp ');
};

const WithdrawalProspekModal = ({ isOpen, onClose, prospek, onSubmit, isProcessing }) => {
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
    if (isOpen && prospek) {
      setFormData({
        nama_agent: prospek.nama_agent || '',
        no_rekening: prospek.no_rekening || '',
        nama_bank: prospek.nama_bank || '',
        atas_nama: prospek.atas_nama || '',
        tanggal_pencairan: new Date().toISOString().split('T')[0],
        catatan: ''
      });
      setErrors({});
    }
  }, [isOpen, prospek]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nama_agent.trim() || formData.nama_agent.trim().length < 3) newErrors.nama_agent = 'Nama agent min 3 karakter';
    if (!formData.no_rekening.trim() || !/^\d+$/.test(formData.no_rekening) || formData.no_rekening.length < 10) newErrors.no_rekening = 'Nomor rekening min 10 angka';
    if (!formData.nama_bank) newErrors.nama_bank = 'Pilih nama bank';
    if (!formData.atas_nama.trim() || formData.atas_nama.trim().length < 3) newErrors.atas_nama = 'Atas nama min 3 karakter';
    
    const selectedDate = new Date(formData.tanggal_pencairan);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!formData.tanggal_pencairan || selectedDate > today) newErrors.tanggal_pencairan = 'Tanggal tidak valid / masa depan';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) onSubmit(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Banknote className="text-green-500 w-5 h-5"/> Cairkan Komisi Prospek</DialogTitle>
          <DialogDescription>Lengkapi data pencairan komisi untuk prospek ini.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="bom-label">Nama Agent <span className="text-red-500">*</span></Label>
            <Input value={formData.nama_agent} onChange={(e) => handleChange('nama_agent', e.target.value)} className="bom-input"/>
            {errors.nama_agent && <p className="bom-error">{errors.nama_agent}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="bom-label">Nomor Rekening <span className="text-red-500">*</span></Label>
              <Input value={formData.no_rekening} onChange={(e) => handleChange('no_rekening', e.target.value)} className="bom-input"/>
              {errors.no_rekening && <p className="bom-error">{errors.no_rekening}</p>}
            </div>
            <div>
              <Label className="bom-label">Nama Bank <span className="text-red-500">*</span></Label>
              <Select value={formData.nama_bank} onValueChange={(val) => handleChange('nama_bank', val)}>
                <SelectTrigger className="bom-input"><SelectValue placeholder="Pilih Bank" /></SelectTrigger>
                <SelectContent>
                  {['BCA', 'Mandiri', 'BNI', 'BRI', 'CIMB', 'Maybank'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.nama_bank && <p className="bom-error">{errors.nama_bank}</p>}
            </div>
          </div>

          <div>
            <Label className="bom-label">Atas Nama <span className="text-red-500">*</span></Label>
            <Input value={formData.atas_nama} onChange={(e) => handleChange('atas_nama', e.target.value)} className="bom-input"/>
            {errors.atas_nama && <p className="bom-error">{errors.atas_nama}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="bom-label">Nominal Komisi</Label>
              <Input value={formatRp(prospek?.nominal_komisi || 0)} readOnly className="bom-input bg-gray-100 font-bold text-green-600"/>
            </div>
            <div>
              <Label className="bom-label">Tanggal Pencairan <span className="text-red-500">*</span></Label>
              <Input type="date" max={new Date().toISOString().split('T')[0]} value={formData.tanggal_pencairan} onChange={(e) => handleChange('tanggal_pencairan', e.target.value)} className="bom-input"/>
              {errors.tanggal_pencairan && <p className="bom-error">{errors.tanggal_pencairan}</p>}
            </div>
          </div>

          <div>
            <Label className="bom-label">Catatan (Opsional)</Label>
            <Textarea value={formData.catatan} onChange={(e) => handleChange('catatan', e.target.value)} className="bom-input min-h-[60px]" />
          </div>

          <DialogFooter>
            <Button type="button" onClick={onClose} disabled={isProcessing} className="bom-btn-secondary">Batal</Button>
            <Button type="submit" disabled={isProcessing} className="bom-btn-success">
              {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Cairkan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalProspekModal;