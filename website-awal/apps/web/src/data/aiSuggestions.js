export const aiSuggestions = {
  user: [
    { id: 'u1', label: 'Paket apa yang cocok untuk saya?', promptKey: 'paket_rekomendasi' },
    { id: 'u2', label: 'Berapa biaya perjalanan?', promptKey: 'biaya_perjalanan' },
    { id: 'u3', label: 'Bagaimana proses pendaftaran?', promptKey: 'proses_pendaftaran' },
    { id: 'u4', label: 'Apa saja dokumen yang diperlukan?', promptKey: 'dokumen_syarat' },
    { id: 'u5', label: 'Kapan keberangkatan berikutnya?', promptKey: 'jadwal_keberangkatan' }
  ],
  admin: [
    { id: 'a1', label: 'Bagaimana cara approve agen?', promptKey: 'admin_approve_agen' },
    { id: 'a2', label: 'Bagaimana cara export laporan?', promptKey: 'admin_export_laporan' },
    { id: 'a3', label: 'Bagaimana cara reset password?', promptKey: 'admin_reset_password' },
    { id: 'a4', label: 'Bagaimana cara ubah komisi rate?', promptKey: 'admin_ubah_komisi' }
  ]
};