import type { ActivityItem, ContentItem } from '../types/content';
import { addDays, toDateKey } from '../utils/date';

export function createSeedContentItems(): ContentItem[] {
  const today = new Date();
  const daysFromNow = (offset: number) => toDateKey(addDays(today, offset));
  const isoDaysAgo = (offset: number, hour = 10) => {
    const d = addDays(today, -offset);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  return [
    {
      id: 'cnt-101',
      title: '5 Kesalahan Umum Saat Menyusun Kalender Konten Bulanan',
      description:
        'Bahas kesalahan perencanaan yang sering membuat tim kewalahan, mulai dari menumpuk ide tanpa prioritas hingga tidak menyiapkan cadangan konten musiman.',
      category: 'Edukasi',
      platform: 'Instagram',
      format: 'Carousel',
      audience: 'Social Media Manager & Tim Marketing UMKM',
      caption:
        'Pernah kehabisan ide tepat di minggu ketiga bulan berjalan? Simak 5 kesalahan perencanaan konten yang diam-diam menghambat konsistensi tim kamu.',
      notes: 'Gunakan desain clean 7 slide dengan contoh template tabel di slide ke-6.',
      hook: 'Bukan kurang kreatif—kalender kontenmu mungkin cuma terlalu padat di awal bulan.',
      publicationDate: daysFromNow(1),
      publicationTime: '10:00',
      status: 'Siap Publikasi',
      createdAt: isoDaysAgo(5, 9),
      updatedAt: isoDaysAgo(1, 14),
      source: 'manual',
    },
    {
      id: 'cnt-102',
      title: 'Di Balik Layar: Cara Tim Kami Riset Ide Konten dalam 30 Menit',
      description:
        'Dokumentasi singkat sesi brainstorming mingguan tim komunikasi, mulai dari mengumpulkan pertanyaan pelanggan sampai mengkurasi 10 topik prioritas.',
      category: 'Behind the Scenes',
      platform: 'TikTok',
      format: 'Reels / Video Pendek',
      audience: 'Kreator Pemula & Tim Brand',
      caption:
        'Tidak perlu rapat berjam-jam untuk dapat ide konten segar. Begini alur riset 30 menit yang rutin kami lakukan setiap Senin pagi.',
      notes: 'Durasi target 45–60 detik dengan subtitle dinamis yang mudah dibaca.',
      hook: 'Ini alasan tim kami jarang banget stuck cari ide konten setiap minggu.',
      publicationDate: daysFromNow(2),
      publicationTime: '17:30',
      status: 'Dalam Produksi',
      createdAt: isoDaysAgo(4, 11),
      updatedAt: isoDaysAgo(1, 9),
      source: 'manual',
    },
    {
      id: 'cnt-103',
      title: 'Studi Kasus: Meningkatkan Konsistensi Publikasi 2x Lipat dalam 60 Hari',
      description:
        'Uraikan langkah praktis bagaimana perubahan alur kerja dari spreadsheet terpisah ke satu dashboard terpusat mempercepat proses review dan persetujuan.',
      category: 'Studi Kasus',
      platform: 'LinkedIn',
      format: 'Single Post / Infografis',
      audience: 'Communication Lead, Founder & Agency Owner',
      caption:
        'Masalah utama tim konten sering kali bukan pada ide, melainkan proses koordinasi yang tercecer di banyak tempat. Ini ringkasan perubahan alur kerja kami selama 60 hari.',
      notes: 'Sertakan grafik perbandingan durasi approval sebelum dan sesudah.',
      hook: 'Dua bulan lalu, tim kami sering melewatkan jadwal tayang hanya karena file draft hilang di chat.',
      publicationDate: daysFromNow(4),
      publicationTime: '09:00',
      status: 'Draft',
      createdAt: isoDaysAgo(3, 15),
      updatedAt: isoDaysAgo(2, 16),
      source: 'manual',
    },
    {
      id: 'cnt-104',
      title: 'Panduan Lengkap Menentukan Pilar Konten untuk Brand Baru',
      description:
        'Artikel mendalam berisi kerangka kerja 4 pilar konten (edukasi, inspirasi, interaksi, dan konversi) lengkap dengan proporsi ideal per minggu.',
      category: 'Tips & Tutorial',
      platform: 'Blog / Website',
      format: 'Artikel Panjang',
      audience: 'Pemilik Bisnis & Strategist Digital',
      caption:
        'Bingung harus posting apa hari ini? Mulai dari membangun pilar konten yang jelas agar setiap unggahan punya tujuan terukur.',
      notes: 'Tambahkan checklist PDF ringan yang bisa diunduh pembaca.',
      hook: 'Tanpa pilar konten yang jelas, audiens sulit mengenali apa yang sebenarnya ditawarkan brand-mu.',
      publicationDate: daysFromNow(6),
      publicationTime: '11:00',
      status: 'Dalam Produksi',
      createdAt: isoDaysAgo(6, 13),
      updatedAt: isoDaysAgo(1, 16),
      source: 'manual',
    },
    {
      id: 'cnt-105',
      title: 'Checklist Sebelum Menekan Tombol Publikasi di Media Sosial',
      description:
        'Daftar periksa ringkas mencakup kesesuaian hook, keterbacaan visual, ejaan caption, tautan CTA, hingga pemilihan waktu tayang optimal.',
      category: 'Tips & Tutorial',
      platform: 'Instagram',
      format: 'Single Post / Infografis',
      audience: 'Admin Media Sosial & Copywriter',
      caption:
        'Simpan postingan ini untuk pengecekan cepat 2 menit sebelum kontenmu resmi tayang!',
      notes: 'Desain ukuran 4:5 agar nyaman di-save dan dibagikan ke Story.',
      hook: 'Satu typo kecil di headline bisa mengalihkan fokus audiens dari pesan utamamu.',
      publicationDate: daysFromNow(0),
      publicationTime: '19:00',
      status: 'Siap Publikasi',
      createdAt: isoDaysAgo(7, 10),
      updatedAt: isoDaysAgo(0, 8),
      source: 'manual',
    },
    {
      id: 'cnt-106',
      title: 'Rangkuman Tren Format Konten Kuartal Ini yang Wajib Dicoba',
      description:
        'Ulasan singkat perubahan preferensi audiens terhadap video vertikal ringkas, carousel berbasis cerita, dan utas edukatif yang padat.',
      category: 'Opini & Insight',
      platform: 'X (Twitter)',
      format: 'Utas (Thread)',
      audience: 'Praktisi Komunikasi & Content Strategist',
      caption:
        'Tiga pola konten yang paling konsisten menarik interaksi audiens dalam beberapa bulan terakhir. Utas singkat:',
      notes: 'Tulis maksimal 6 tweet agar tetap padat dan mudah dibagikan ulang.',
      hook: 'Konten yang terlalu sempurna seperti iklan makin cepat di-skip. Ini format yang justru bertahan.',
      publicationDate: daysFromNow(-2),
      publicationTime: '12:00',
      status: 'Sudah Dipublikasikan',
      createdAt: isoDaysAgo(10, 9),
      updatedAt: isoDaysAgo(2, 12),
      source: 'manual',
    },
    {
      id: 'cnt-107',
      title: 'Cerita Pelanggan: Menghemat 5 Jam Kerja per Minggu untuk Briefing Konten',
      description:
        'Wawancara ringkas dengan salah satu tim kreatif mengenai dampak menggunakan alur brief yang seragam untuk desainer dan penulis.',
      category: 'Testimoni',
      platform: 'LinkedIn',
      format: 'Carousel',
      audience: 'Head of Marketing & Brand Manager',
      caption:
        'Waktu 5 jam seminggu mungkin terdengar kecil, sampai dikalikan satu tim berisi 4 orang. Berikut pengalaman mereka merapikan alur produksi.',
      notes: 'Minta izin akhir untuk mencantumkan kutipan dan logo mitra.',
      hook: 'Revisi berulang kali biasanya bukan karena eksekusi buruk—melainkan brief awal yang belum utuh.',
      publicationDate: daysFromNow(-4),
      publicationTime: '08:30',
      status: 'Sudah Dipublikasikan',
      createdAt: isoDaysAgo(12, 14),
      updatedAt: isoDaysAgo(4, 9),
      source: 'manual',
    },
    {
      id: 'cnt-108',
      title: 'Cara Mengubah 1 Artikel Panjang Menjadi 5 Konten Mikro',
      description:
        'Ide konten repurposing agar satu riset mendalam dapat diolah menjadi carousel, video pendek, infografis, utas, dan kuis story.',
      category: 'Edukasi',
      platform: 'YouTube Shorts',
      format: 'Video Edukasi',
      audience: 'Solo Creator & Tim Konten Kecil',
      caption:
        'Satu topik bagus tidak harus habis dalam sekali tayang. Begini strategi memecahnya menjadi 5 format berbeda.',
      notes: 'Belum dijadwalkan; tunggu konfirmasi jadwal rekaman minggu depan.',
      hook: 'Capek bikin konten baru setiap hari? Coba daur ulang satu artikel ini jadi 5 postingan.',
      publicationDate: '',
      publicationTime: '',
      status: 'Ide',
      createdAt: isoDaysAgo(2, 10),
      source: 'manual',
    },
    {
      id: 'cnt-109',
      title: 'Q&A Mingguan: Pertanyaan Paling Sering tentang Jam Posting Terbaik',
      description:
        'Kumpulkan 4 pertanyaan dari audiens mengenai waktu unggah terbaik di tiap platform dan jawab berdasarkan data performa internal.',
      category: 'Pengumuman',
      platform: 'Instagram',
      format: 'Story Interaktif',
      audience: 'Followers Aktif & Komunitas',
      caption:
        'Jam posting terbaik tidak selalu sama untuk setiap audiens. Yuk cek hasil eksperimen 30 hari terakhir kami!',
      notes: 'Tambahkan stiker polling di slide pertama untuk mendorong interaksi.',
      hook: 'Benarkah posting jam 7 malam selalu paling ramai? Hasil tes kami ternyata berbeda.',
      publicationDate: '',
      publicationTime: '',
      status: 'Ide',
      createdAt: isoDaysAgo(1, 13),
      source: 'manual',
    },
    {
      id: 'cnt-110',
      title: 'Pengenalan Kampanye Akhir Tahun: Kolaborasi Komunitas Kreatif',
      description:
        'Teaser resmi mengenai rangkaian sesi berbagi dan publikasi kolaboratif bersama praktisi komunikasi selama satu bulan penuh.',
      category: 'Produk & Layanan',
      platform: 'Instagram',
      format: 'Reels / Video Pendek',
      audience: 'Masyarakat Umum, Komunitas & Mitra Brand',
      caption:
        'Bulan ini kami menyiapkan serangkaian konten spesial bersama praktisi inspiratif. Catat tanggal peluncurannya!',
      notes: 'Sinkronkan jadwal rilis dengan newsletter email dan LinkedIn.',
      hook: 'Sesuatu yang spesial sedang kami siapkan untuk menutup kuartal ini dengan lebih produktif.',
      publicationDate: daysFromNow(8),
      publicationTime: '16:00',
      status: 'Draft',
      createdAt: isoDaysAgo(3, 17),
      updatedAt: isoDaysAgo(1, 11),
      source: 'manual',
    },
  ];
}

export function createSeedActivities(): ActivityItem[] {
  const now = Date.now();
  return [
    {
      id: 'act-1',
      type: 'status_changed',
      title: 'Checklist Sebelum Menekan Tombol Publikasi',
      detail: 'Status diubah menjadi Siap Publikasi',
      timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
      contentId: 'cnt-105',
    },
    {
      id: 'act-2',
      type: 'scheduled',
      title: '5 Kesalahan Umum Saat Menyusun Kalender Konten Bulanan',
      detail: 'Dijadwalkan untuk tayang pukul 10:00 di Instagram',
      timestamp: new Date(now - 1000 * 60 * 60 * 4).toISOString(),
      contentId: 'cnt-101',
    },
    {
      id: 'act-3',
      type: 'created',
      title: 'Q&A Mingguan: Pertanyaan Paling Sering tentang Jam Posting Terbaik',
      detail: 'Ide baru ditambahkan ke Bank Ide Konten',
      timestamp: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
      contentId: 'cnt-109',
    },
    {
      id: 'act-4',
      type: 'status_changed',
      title: 'Rangkuman Tren Format Konten Kuartal Ini',
      detail: 'Status diubah menjadi Sudah Dipublikasikan',
      timestamp: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
      contentId: 'cnt-106',
    },
  ];
}
