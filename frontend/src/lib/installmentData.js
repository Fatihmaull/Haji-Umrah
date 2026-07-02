/**
 * Utility to generate installment schedules based on Package Type and Start Date
 */

export const PAKET_PRICES = {
  'Umrah Standar': 30000000,
  'Umrah Plus': 40000000,
  'Umrah Eksklusif': 50000000
};

export const getInstallmentSchedule = (paketName, startDateStr) => {
  const start = new Date(startDateStr);
  const schedule = [];
  
  let dpAmount = 0;
  let cicilanAmount = 0;

  if (paketName === 'Umrah Standar') {
    dpAmount = 10000000;
    cicilanAmount = 5000000;
  } else if (paketName === 'Umrah Plus') {
    dpAmount = 15000000;
    cicilanAmount = 6250000;
  } else if (paketName === 'Umrah Eksklusif') {
    dpAmount = 20000000;
    cicilanAmount = 7500000;
  } else {
    // Fallback default
    dpAmount = 10000000;
    cicilanAmount = 5000000;
  }

  // 1. DP (Due in 7 days)
  const dpDate = new Date(start);
  dpDate.setDate(dpDate.getDate() + 7);
  schedule.push({
    no: 1,
    tipe: 'DP',
    jumlah: dpAmount,
    tgl_jatuh_tempo: dpDate.toISOString().split('T')[0],
    status: 'Pending',
    tgl_bayar: null
  });

  // 2. Cicilan 1-4 (Due in 30, 60, 90, 120 days)
  const intervals = [30, 60, 90, 120];
  intervals.forEach((days, index) => {
    const cicilanDate = new Date(start);
    cicilanDate.setDate(cicilanDate.getDate() + days);
    schedule.push({
      no: index + 2,
      tipe: `Cicilan ${index + 1}`,
      jumlah: cicilanAmount,
      tgl_jatuh_tempo: cicilanDate.toISOString().split('T')[0],
      status: 'Pending',
      tgl_bayar: null
    });
  });

  return schedule;
};