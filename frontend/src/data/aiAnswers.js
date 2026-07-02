export const aiAnswers = {
  paket_rekomendasi: {
    title: 'Rekomendasi Paket Umrah',
    shortAnswer: 'Kami menyediakan beberapa paket umrah yang dapat disesuaikan dengan kebutuhan dan budget Anda.',
    details: [
      'Paket Reguler (9 Hari) - Fokus pada ibadah inti dengan biaya terjangkau.',
      'Paket Plus Turki/Dubai (12 Hari) - Ibadah umrah plus wisata religi kesejarahan.',
      'Paket VIP/Premium - Fasilitas hotel bintang 5 dekat pelataran masjid.'
    ],
    cta: { text: 'Lihat Semua Paket', action: '/paket' }
  },
  biaya_perjalanan: {
    title: 'Biaya Perjalanan Umrah',
    shortAnswer: 'Biaya perjalanan umrah bervariasi mulai dari Rp 25.000.000 hingga Rp 45.000.000 tergantung paket yang dipilih.',
    table: [
      { item: 'Reguler (Bintang 3)', price: 'Mulai Rp 25 Juta' },
      { item: 'VIP (Bintang 5)', price: 'Mulai Rp 35 Juta' },
      { item: 'Plus Wisata', price: 'Mulai Rp 38 Juta' }
    ],
    details: ['Biaya sudah termasuk tiket pesawat PP, visa, hotel, makan 3x sehari, dan muthawwif.'],
    cta: { text: 'Simulasi Angsuran', action: '/simulasi-angsuran' }
  },
  proses_pendaftaran: {
    title: 'Proses Pendaftaran Jamaah',
    shortAnswer: 'Proses pendaftaran sangat mudah dan bisa dilakukan sepenuhnya melalui agen terdaftar kami.',
    details: [
      'Pilih paket keberangkatan yang diinginkan.',
      'Serahkan KTP dan bayar Booking Fee (DP) minimal Rp 5.000.000.',
      'Lengkapi dokumen persyaratan maksimal 1 bulan sebelum keberangkatan.',
      'Pelunasan maksimal 3 minggu sebelum keberangkatan.'
    ],
    cta: { text: 'Mulai Pendaftaran', action: '/manajemen-jamaah' }
  },
  dokumen_syarat: {
    title: 'Persyaratan Dokumen',
    shortAnswer: 'Untuk memproses visa dan tiket, kami membutuhkan beberapa dokumen pribadi Anda.',
    details: [
      'Paspor asli dengan masa berlaku minimal 7 bulan (nama minimal 2 kata).',
      'Fotokopi KTP dan Kartu Keluarga (KK).',
      'Buku Nikah asli (bagi suami istri).',
      'Pas foto berwarna ukuran 4x6 (latar putih, wajah 80%).',
      'Buku Kuning (Suntik Meningitis).'
    ],
    cta: { text: 'Upload Dokumen', action: '/dokumen' }
  },
  jadwal_keberangkatan: {
    title: 'Jadwal Keberangkatan',
    shortAnswer: 'Kami memiliki jadwal keberangkatan rutin 2-3 kali setiap bulan selama musim umrah.',
    details: [
      'Tersedia jadwal awal bulan, pertengahan, dan akhir bulan.',
      'Silakan hubungi agen Anda untuk melihat seat yang masih tersedia pada bulan yang Anda inginkan.'
    ]
  },
  admin_approve_agen: {
    title: 'Cara Approve Agen',
    shortAnswer: 'Persetujuan agen dilakukan melalui menu Manajemen Agen di Dashboard Admin.',
    details: [
      'Buka menu Manajemen Agen dari sidebar.',
      'Pilih tab/filter "Pending" untuk melihat agen baru.',
      'Klik tombol "Approve" (ikon centang hijau) pada baris agen terkait.',
      'Agen akan menerima notifikasi bahwa akunnya telah aktif.'
    ],
    cta: { text: 'Ke Manajemen Agen', action: '/admin/agen' }
  },
  admin_export_laporan: {
    title: 'Export Laporan Komisi',
    shortAnswer: 'Anda dapat mengekspor laporan komisi ke dalam format CSV untuk kebutuhan finance.',
    details: [
      'Buka menu Laporan Komisi.',
      'Gunakan filter tanggal atau status jika diperlukan.',
      'Klik tombol "Export CSV" di pojok kanan atas.',
      'File akan otomatis terunduh ke perangkat Anda.'
    ],
    cta: { text: 'Laporan Komisi', action: '/admin/komisi-laporan' }
  },
  admin_reset_password: {
    title: 'Reset Password User',
    shortAnswer: 'Admin tidak dapat melihat password user, namun dapat memicu link reset password.',
    details: [
      'Navigasi ke menu Manajemen Agen atau Manajemen Jamaah.',
      'Buka detail profil user tersebut.',
      'Pilih opsi "Kirim Link Reset Password".'
    ]
  },
  admin_ubah_komisi: {
    title: 'Ubah Komisi Rate Default',
    shortAnswer: 'Rate komisi default digunakan sebagai acuan awal saat agen baru mendaftar.',
    details: [
      'Masuk ke menu Settings Admin.',
      'Cari bagian "Pengaturan Komisi".',
      'Ubah persentase atau nominal default, lalu klik Simpan.',
      'Catatan: Ini tidak mengubah rate komisi agen lama yang sudah diset secara khusus.'
    ],
    cta: { text: 'Buka Settings', action: '/admin/settings' }
  },
  fallback: {
    title: 'Maaf, saya tidak mengerti',
    shortAnswer: 'Saya adalah asisten virtual Bahana yang masih terus belajar.',
    details: [
      'Silakan gunakan pertanyaan dari saran di bawah, atau hubungi customer service kami untuk bantuan lebih lanjut.'
    ]
  }
};