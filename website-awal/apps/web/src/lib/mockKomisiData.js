export const mockTransactions = [
  // FASE 1: Uang Masuk (Bulan ini, sebelum tgl 20)
  {
    id: 'TX-2026-06-001',
    tanggal_uang_masuk: '2026-06-15',
    nama_pelanggan: 'Budi Santoso',
    nup: 'NUP-101',
    paket: 'Umrah Plus',
    nominal_omzet: 250000000,
    komisi_nominal: 5000000,
    status: 'Aktif'
  },
  {
    id: 'TX-2026-06-002',
    tanggal_uang_masuk: '2026-06-05',
    nama_pelanggan: 'Siti Aminah',
    nup: 'NUP-102',
    paket: 'Umrah Reguler',
    nominal_omzet: 200000000,
    komisi_nominal: 4000000,
    status: 'Aktif'
  },
  // FASE 2: Saldo (Bulan lalu, belum tgl 20 di bulan ini)
  {
    id: 'TX-2026-05-003',
    tanggal_uang_masuk: '2026-05-25',
    nama_pelanggan: 'Ahmad Yani',
    nup: 'NUP-103',
    paket: 'Haji Furoda',
    nominal_omzet: 300000000,
    komisi_nominal: 6000000,
    status: 'Aktif'
  },
  {
    id: 'TX-2026-05-004',
    tanggal_uang_masuk: '2026-05-10',
    nama_pelanggan: 'Dewi Lestari',
    nup: 'NUP-104',
    paket: 'Umrah Plus',
    nominal_omzet: 250000000,
    komisi_nominal: 5000000,
    status: 'Aktif'
  },
  // FASE 3: Pengajuan Pencairan (2 bulan lalu, sudah melewati masa saldo)
  {
    id: 'TX-2026-04-005',
    tanggal_uang_masuk: '2026-04-15',
    nama_pelanggan: 'Rudi Hermawan',
    nup: 'NUP-105',
    paket: 'Umrah Reguler',
    nominal_omzet: 200000000,
    komisi_nominal: 4000000,
    status: 'Aktif'
  },
  {
    id: 'TX-2026-04-006',
    tanggal_uang_masuk: '2026-04-05',
    nama_pelanggan: 'Lina Marlina',
    nup: 'NUP-106',
    paket: 'Haji Khusus',
    nominal_omzet: 300000000,
    komisi_nominal: 6000000,
    status: 'Aktif'
  },
  // FASE 4: Selesai (Sudah ditarik di masa lalu)
  {
    id: 'TX-2026-03-007',
    tanggal_uang_masuk: '2026-03-10',
    nama_pelanggan: 'Joko Anwar',
    nup: 'NUP-107',
    paket: 'Umrah Reguler',
    nominal_omzet: 200000000,
    komisi_nominal: 4000000,
    status: 'Selesai'
  }
];

export const mockWithdrawals = [
  {
    id: 'WD-2024-05-21',
    tanggal_pencairan: '2024-05-21',
    jumlah: 5000000,
    status: 'Berhasil',
    metode: 'Transfer Bank'
  },
  {
    id: 'WD-2024-04-22',
    tanggal_pencairan: '2024-04-22',
    jumlah: 8000000,
    status: 'Berhasil',
    metode: 'Transfer Bank'
  },
  {
    id: 'WD-2024-03-20',
    tanggal_pencairan: '2024-03-20',
    jumlah: 4000000,
    status: 'Pending',
    metode: 'Tunai'
  },
  {
    id: 'WD-2024-02-18',
    tanggal_pencairan: '2024-02-18',
    jumlah: 6000000,
    status: 'Berhasil',
    metode: 'Transfer Bank'
  },
  {
    id: 'WD-2024-01-15',
    tanggal_pencairan: '2024-01-15',
    jumlah: 3000000,
    status: 'Ditolak',
    metode: 'Transfer Bank'
  }
];