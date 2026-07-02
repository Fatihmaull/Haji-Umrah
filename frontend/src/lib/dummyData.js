import { generateId } from './utils';

export const initializeDummyData = () => {
  const checkAndSet = (key, data) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(data));
    }
  };

  // Generate Jamaah
  const packages = ['VIP', 'Plus', 'Reguler', 'Ekonomi'];
  const prices = { VIP: 45000000, Plus: 35000000, Reguler: 28000000, Ekonomi: 24000000 };
  
  const dummyJamaah = Array.from({ length: 55 }).map((_, i) => {
    const pkt = packages[i % packages.length];
    const total_tagihan = prices[pkt];
    const dibayar = i % 3 === 0 ? total_tagihan : (i % 2 === 0 ? total_tagihan * 0.5 : 0);
    return {
      id: generateId('JAM'),
      nama: `Jamaah ${i + 1}`,
      nup: `NUP-00${i + 1}`,
      paket: pkt,
      total_tagihan,
      total_dibayar: dibayar,
      sisa_tagihan: total_tagihan - dibayar,
      status: dibayar === total_tagihan ? 'Lunas' : (dibayar > 0 ? 'Cicilan' : 'Baru'),
      created: new Date(Date.now() - Math.random() * 10000000000).toISOString()
    };
  });

  // Generate Payments
  const dummyPembayaran = dummyJamaah.flatMap(j => {
    if (j.total_dibayar === 0) return [];
    return [{
      id: generateId('PAY'),
      jamaah_id: j.id,
      nominal: j.total_dibayar,
      metode: 'Transfer Bank',
      tanggal: new Date(Date.now() - Math.random() * 5000000000).toISOString().split('T')[0],
      status: 'Terverifikasi',
      created: new Date().toISOString()
    }];
  });

  // Generate Invoices
  const dummyInvoice = dummyJamaah.map((j, i) => ({
    id: generateId('INV'),
    nomor_invoice: `INV-2026-${String(i+1).padStart(4, '0')}`,
    jamaah_id: j.id,
    total_tagihan: j.total_tagihan,
    total_dibayar: j.total_dibayar,
    sisa_tagihan: j.sisa_tagihan,
    status: j.sisa_tagihan === 0 ? 'Lunas' : (j.total_dibayar > 0 ? 'Sebagian Dibayar' : 'Belum Dibayar'),
    created: j.created
  }));

  const dummyKomisi = [
    { id: '1', marketing: 'Rina Wijaya', jamaah_id: dummyJamaah[0].id, nilai_paket: 35000000, persentase: 5, nominal: 1750000, status: 'Siap Dibayar', created: new Date().toISOString() },
    { id: '2', marketing: 'Budi Santoso', jamaah_id: dummyJamaah[1].id, nilai_paket: 45000000, persentase: 5, nominal: 2250000, status: 'Sudah Dibayar', created: new Date().toISOString() }
  ];

  const dummyPengeluaran = [
    { id: '1', tanggal: new Date().toISOString().split('T')[0], kategori: 'Operasional Kantor', deskripsi: 'Listrik & Internet', nominal: 2500000, keterangan: '', created: new Date().toISOString() },
    { id: '2', tanggal: new Date(Date.now() - 86400000).toISOString().split('T')[0], kategori: 'Hotel Makkah', deskripsi: 'DP Hotel', nominal: 150000000, keterangan: '', created: new Date().toISOString() }
  ];

  checkAndSet('nwh_jamaah', dummyJamaah);
  checkAndSet('nwh_pembayaran', dummyPembayaran);
  checkAndSet('nwh_invoice', dummyInvoice);
  checkAndSet('nwh_komisi', dummyKomisi);
  checkAndSet('nwh_pengeluaran', dummyPengeluaran);
};