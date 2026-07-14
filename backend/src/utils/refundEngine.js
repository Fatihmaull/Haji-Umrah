/**
 * Refund Engine — NWH
 * Kalkulasi otomatis potongan refund berdasarkan matriks brief klien
 * dan anti-fraud name matching.
 */

/**
 * Hitung jumlah refund berdasarkan kondisi pembatalan.
 *
 * @param {Object} params
 * @param {number} params.totalTerbayar         - Total yang sudah dibayar jamaah (Rp)
 * @param {string} params.tanggalKeberangkatan  - ISO date string keberangkatan
 * @param {string} params.tanggalRequest        - ISO date string pengajuan refund (default: now)
 * @param {boolean} params.visaSudahDiterbitkan - Apakah visa sudah terbit?
 * @returns {{ jumlahRefund: number, persentase: number, alasan: string, kategori: string }}
 */
function calculateRefund({ totalTerbayar, tanggalKeberangkatan, tanggalRequest, visaSudahDiterbitkan = false, logistikSudahDiambil = false }) {
  const terbayar = Number(totalTerbayar) || 0;
  const tglRequest = tanggalRequest ? new Date(tanggalRequest) : new Date();
  const tglBerangkat = tanggalKeberangkatan ? new Date(tanggalKeberangkatan) : null;

  // Skenario 1: Total bayar sangat kecil (≤ Rp 1.000.000) → 100% hangus
  if (terbayar <= 1_000_000) {
    return {
      jumlahRefund: 0,
      persentase: 0,
      alasan: `Total pembayaran ≤ Rp 1.000.000 (Rp ${formatRp(terbayar)}) — seluruh pembayaran hangus sesuai ketentuan.`,
      kategori: 'HANGUS_TOTAL'
    };
  }

  // Skenario 2: Visa sudah diterbitkan → 0% dikembalikan
  if (visaSudahDiterbitkan) {
    return {
      jumlahRefund: 0,
      persentase: 0,
      alasan: 'Visa perjalanan sudah diterbitkan — refund tidak dapat diproses.',
      kategori: 'VISA_DITERBITKAN'
    };
  }

  // Hitung selisih hari ke keberangkatan
  let hariSebelumBerangkat = null;
  if (tglBerangkat) {
    const msPerDay = 1000 * 60 * 60 * 24;
    hariSebelumBerangkat = Math.floor((tglBerangkat - tglRequest) / msPerDay);
  }

  // (L2) Tanpa tanggal keberangkatan, JANGAN otomatis pakai bracket termurah
  // (potongan 10% / refund ~90%). Tandai untuk review manual admin — nominal
  // final ditentukan setelah admin memverifikasi tanggal keberangkatan.
  if (hariSebelumBerangkat === null) {
    return {
      jumlahRefund: 0,
      persentase: 0,
      alasan: 'Tanggal keberangkatan tidak tersedia — pengajuan memerlukan review manual admin sebelum nominal ditentukan.',
      kategori: 'PERLU_REVIEW_MANUAL',
    };
  }

  // Skenario 3: > 30 hari sebelum keberangkatan → Potongan Admin 10% + Logistik
  if (hariSebelumBerangkat > 30) {
    let potongan = 0;
    let alasanArr = [];
    
    let adminFee = Math.round(terbayar * 0.1);
    potongan += adminFee;
    alasanArr.push(`Potongan admin 10% (Rp ${formatRp(adminFee)})`);
    
    if (logistikSudahDiambil) {
      potongan += 1500000;
      alasanArr.push('Biaya Logistik (Rp 1.500.000)');
    }

    let jumlahRefund = terbayar - potongan;
    if (jumlahRefund < 0) jumlahRefund = 0;

    return {
      jumlahRefund,
      persentase: Math.round((jumlahRefund / terbayar) * 100),
      alasan: `Pembatalan > 30 hari: ${alasanArr.join(' + ')}.`,
      kategori: 'BATAL_LEBIH_30_HARI'
    };
  }

  // Skenario 4: 15-30 hari sebelum keberangkatan → 50% dikembalikan
  if (hariSebelumBerangkat >= 15) {
    const jumlahRefund = Math.round(terbayar * 0.5);
    return {
      jumlahRefund,
      persentase: 50,
      alasan: `Pembatalan ${hariSebelumBerangkat} hari sebelum keberangkatan (15-30 hari) — dikembalikan 50%.`,
      kategori: 'BATAL_15_30_HARI'
    };
  }

  // Skenario 5: < 15 hari sebelum keberangkatan → 25% dikembalikan
  const jumlahRefund = Math.round(terbayar * 0.25);
  return {
    jumlahRefund,
    persentase: 25,
    alasan: `Pembatalan ${hariSebelumBerangkat} hari sebelum keberangkatan (< 15 hari) — dikembalikan 25%.`,
    kategori: 'BATAL_KURANG_15_HARI'
  };
}

/**
 * Hitung SLA deadline refund (30 hari kerja dari tanggal request).
 * Hari kerja = Senin–Jumat (tidak include Sabtu/Minggu).
 *
 * @param {string|Date} tanggalRequest
 * @returns {Date}
 */
function hitungSLADeadline(tanggalRequest) {
  const start = new Date(tanggalRequest || new Date());
  let hariKerja = 0;
  const current = new Date(start);

  while (hariKerja < 30) {
    current.setDate(current.getDate() + 1);
    const day = current.getDay(); // 0=Sun, 6=Sat
    if (day !== 0 && day !== 6) hariKerja++;
  }

  return current;
}

/**
 * Anti-fraud: verifikasi nama rekening tujuan refund harus cocok
 * dengan atas_nama agen yang terdaftar.
 *
 * Cocok jika: setelah lowercase + trim + normalisasi spasi, string sama.
 *
 * @param {string} namaRekeningInput  - nama yang dimasukkan pemohon
 * @param {string} atasNamaAgen       - nama atas nama rekening agen terdaftar
 * @returns {{ passed: boolean, notes: string }}
 */
function checkAntiFraud(namaRekeningInput, atasNamaAgen) {
  if (!namaRekeningInput || !atasNamaAgen) {
    return {
      passed: false,
      notes: 'Data nama rekening atau atas nama agen tidak lengkap untuk diverifikasi.'
    };
  }

  const normalize = (str) => str.toLowerCase().replace(/\s+/g, ' ').trim();
  const inputNorm = normalize(namaRekeningInput);
  const agenNorm = normalize(atasNamaAgen);

  if (inputNorm === agenNorm) {
    return {
      passed: true,
      notes: `Verifikasi nama lulus: "${namaRekeningInput}" cocok dengan data rekening agen terdaftar.`
    };
  }

  // Partial match fallback: semua kata input harus ada di agen nama
  const inputWords = inputNorm.split(' ');
  const agenWords = agenNorm.split(' ');
  const allMatch = inputWords.every(w => agenWords.includes(w));

  if (allMatch && inputWords.length >= 2) {
    return {
      passed: true,
      notes: `Verifikasi nama lulus (partial match): "${namaRekeningInput}" ≈ "${atasNamaAgen}".`
    };
  }

  return {
    passed: false,
    notes: `FRAUD CHECK GAGAL: Nama rekening "${namaRekeningInput}" tidak cocok dengan atas nama agen terdaftar "${atasNamaAgen}". Proses refund ditolak otomatis.`
  };
}

/** Helper format Rupiah */
function formatRp(n) {
  return new Intl.NumberFormat('id-ID').format(n || 0);
}

module.exports = { calculateRefund, hitungSLADeadline, checkAntiFraud };
