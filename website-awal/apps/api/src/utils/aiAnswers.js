// Local knowledge base for fallback responses
const aiAnswers = {
  umroh: {
    keywords: ['umroh', 'paket', 'haji', 'ibadah'],
    answer: 'Bahana Partnership menawarkan berbagai paket umroh dengan harga terjangkau dan layanan terbaik. Paket kami mencakup penerbangan, akomodasi, dan pemandu wisata berpengalaman. Silakan hubungi kami untuk informasi paket terbaru dan promo spesial.',
  },
  pendaftaran: {
    keywords: ['daftar', 'pendaftaran', 'cara', 'proses'],
    answer: 'Proses pendaftaran umroh Bahana Partnership sangat mudah: 1) Hubungi kami melalui telepon atau WhatsApp, 2) Isi formulir pendaftaran, 3) Serahkan dokumen yang diperlukan, 4) Lakukan pembayaran sesuai jadwal, 5) Tunggu keberangkatan. Tim kami siap membantu Anda di setiap langkah.',
  },
  dokumen: {
    keywords: ['dokumen', 'paspor', 'visa', 'syarat'],
    answer: 'Dokumen yang diperlukan untuk umroh: 1) Paspor asli (berlaku minimal 6 bulan), 2) Fotokopi paspor, 3) Kartu identitas, 4) Foto 4x6 (4 lembar), 5) Surat keterangan dari kantor/sekolah, 6) Surat izin dari keluarga (jika diperlukan). Kami akan membantu proses visa Anda.',
  },
  komisi: {
    keywords: ['komisi', 'keuntungan', 'mitra', 'partner'],
    answer: 'Bergabunglah sebagai mitra Bahana Partnership dan dapatkan komisi menarik untuk setiap pendaftaran yang Anda bawa. Komisi berkisar dari 5-15% tergantung paket dan jumlah pendaftar. Hubungi tim marketing kami untuk informasi lebih detail tentang program kemitraan.',
  },
  default: {
    answer: 'Terima kasih atas pertanyaan Anda. Untuk informasi lebih detail tentang paket umroh, pendaftaran, dokumen, atau program kemitraan, silakan hubungi tim customer service kami melalui telepon atau WhatsApp. Kami siap membantu Anda 24/7.',
  },
};

export function getLocalAnswer(message) {
  const lowerMessage = message.toLowerCase();
  
  for (const [key, data] of Object.entries(aiAnswers)) {
    if (key !== 'default' && data.keywords) {
      if (data.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return data.answer;
      }
    }
  }
  
  return aiAnswers.default.answer;
}