import { useMemo } from 'react';

export const useKomisiStatus = (transactions, simulatedDateStr = '2026-06-19') => {
  return useMemo(() => {
    const currentDate = new Date(simulatedDateStr);
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); // 0-11
    const currentDay = currentDate.getDate();

    let totalUangMasuk = 0;
    let totalKomisi = 0;
    let totalSaldo = 0;
    let totalPengajuan = 0;

    const mappedTransactions = transactions.map(tx => {
      const txDate = new Date(tx.tanggal_uang_masuk);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();
      
      const monthDiff = (currentYear - txYear) * 12 + (currentMonth - txMonth);
      
      let phase = 'FASE_4_SELESAI';
      
      if (tx.status === 'Selesai' || tx.status === 'Dicairkan') {
        phase = 'FASE_4_SELESAI';
      } else if (monthDiff === 0) {
        // Transaksi bulan ini: Uang Masuk sebelum tgl 20, Saldo setelah tgl 20
        phase = currentDay < 20 ? 'FASE_1_UANG_MASUK' : 'FASE_2_SALDO';
      } else if (monthDiff === 1) {
        // Transaksi bulan lalu: Saldo sebelum tgl 20, Pencairan setelah tgl 20
        phase = currentDay < 20 ? 'FASE_2_SALDO' : 'FASE_3_PENCAIRAN';
      } else if (monthDiff > 1) {
        // Transaksi 2 bulan lalu atau lebih: Sudah bisa dicairkan
        phase = 'FASE_3_PENCAIRAN';
      } else {
        // Tanggal masa depan fallback
        phase = 'FASE_1_UANG_MASUK';
      }

      // Aggregate totals
      if (phase === 'FASE_1_UANG_MASUK') {
        totalUangMasuk += tx.nominal_omzet;
        totalKomisi += tx.komisi_nominal;
      } else if (phase === 'FASE_2_SALDO') {
        totalSaldo += tx.komisi_nominal;
      } else if (phase === 'FASE_3_PENCAIRAN') {
        totalPengajuan += tx.komisi_nominal;
      }

      return { ...tx, phase };
    });

    // Enabled if it is day 20 or later AND there are funds to withdraw
    const isCairkanEnabled = currentDay >= 20 && totalPengajuan > 0;

    return {
      uang_masuk: totalUangMasuk,
      komisi: totalKomisi,
      saldo: totalSaldo,
      pengajuan_pencairan: totalPengajuan,
      transactions: mappedTransactions,
      isCairkanEnabled
    };
  }, [transactions, simulatedDateStr]);
};