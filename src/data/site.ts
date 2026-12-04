// Data lokal fallback — semua harga/jadwal mengikuti publikasi Instagram
// @santri_pedia.id. Nama tutor, harga batch Balaghah/Debat berikutnya, dan
// produk video eksklusif BELUM dikonfirmasi klien: tidak dikarang.
export const WA = 'https://wa.me/6285724549981';
export const WA_NUMBER = '0857-2454-9981';
export const IG = 'https://www.instagram.com/santri_pedia.id';

export const site = {
  name: 'Santri Pedia',
  tagline: 'Kelas Tata Bahasa Arab',
  logo: '/images/logo.png',
};

export const navLinks = [
  { label: 'Kelas', href: '/kelas' },
  { label: 'Cara Daftar', href: '/#cara-daftar' },
  { label: 'Jadwal', href: '/#jadwal' },
  { label: 'FAQ', href: '/#faq' },
];

export const hero = {
  badge: 'Batch Baru Dibuka',
  headlineTop: 'Mahir Bahasa Arab,',
  headlineBottom: 'dari Nol sampai Bisa Baca Kitab',
  subheadline:
    'Kelas online tata bahasa Arab untuk santri dan umum: Nahwu, Shorof, Muhadatsah, sampai Balaghah. Live via Zoom bersama tutor kompeten, lengkap dengan rekaman, modul, dan e-sertifikat.',
  microcopy: 'Rp50.000 · 8 Pertemuan · via Zoom · Rekaman + E-Sertifikat',
};

export const formats = [
  {
    title: 'Kelas Live Zoom',
    text: 'Kelas langsung terjadwal bersama tutor, maksimal 30 peserta per kelas. Ada sesi tanya jawab dan konsultasi gratis di setiap pertemuan.',
    points: ['Jadwal tetap tiap pekan', 'Grup diskusi WhatsApp', 'Rekaman setelah kelas'],
  },
  {
    title: 'Video Eksklusif',
    text: 'Materi rekaman berbayar yang bisa diakses kapan saja dari akunmu setelah login. Sedang disiapkan sebagai bagian dari sistem website Santri Pedia.',
    points: ['Akses dari dashboard peserta', 'Belajar sesuai waktumu', 'Progres tercatat otomatis'],
  },
];

export const steps = [
  { title: 'Pilih Kelas', text: 'Tentukan kelas yang sesuai kebutuhanmu: Muhadatsah untuk berani bicara, Nahwu Shorof untuk kuat membaca kitab, atau kelas lanjutan lainnya.' },
  { title: 'Bayar Online', text: 'Selesaikan pembayaran kelas. Untuk Kursus Mahir Bahasa Arab, cukup Rp50.000 untuk sampai 8 pertemuan.' },
  { title: 'Akses Video & Ikut Live', text: 'Gabung grup kelas, ikuti sesi live via Zoom, dan putar ulang rekamannya kapan pun dari akunmu.' },
];

export interface KelasItem {
  slug: string;
  title: string;
  category: string;
  categories: string[];
  level: string;
  arabic: string;
  meetings: string;
  schedule: string;
  price: string;
  priceNote: string;
  type: string;
  pastel: string;
  image: string;
  desc: string;
  curriculum: string[];
  requirements: string[];
}

export const kelas: KelasItem[] = [
  {
    slug: 'muhadatsah',
    image: '/images/kelas-muhadatsah.jpg',
    title: 'Kelas Muhadatsah',
    category: 'Muhadatsah',
    categories: ['Muhadatsah', 'Live Zoom'],
    level: 'Semua Tingkat',
    arabic: 'المحادثة',
    meetings: '8 Pertemuan',
    schedule: 'Senin & Selasa · 19.30–20.30 WIB',
    price: 'Rp50.000',
    priceNote: 'Sekali bayar sampai 8 pertemuan',
    type: 'Live Zoom',
    pastel: '#ddf4ff',
    desc: 'Kelas percakapan Bahasa Arab untuk melatih keberanian dan kelancaran berbicara. Bagian dari Kursus Mahir Bahasa Arab Santri Pedia, dibimbing tutor kompeten dengan praktik di setiap pertemuan.',
    curriculum: [
      'Perkenalan dan ungkapan sehari-hari',
      'Percakapan di kelas dan lingkungan pesantren',
      'Bertanya, menjawab, dan meminta izin',
      'Menceritakan aktivitas harian',
      'Diskusi topik ringan bersama teman kelas',
      'Praktik dialog berpasangan',
      'Presentasi singkat Bahasa Arab',
      'Evaluasi dan praktik penutup',
    ],
    requirements: ['Bisa membaca Al-Qur\u2019an dasar', 'Memiliki HP atau laptop', 'Berusia minimal 12 tahun'],
  },
  {
    slug: 'nahwu-shorof',
    image: '/images/kelas-nahwu.jpg',
    title: 'Kelas Nahwu Shorof',
    category: 'Nahwu · Shorof',
    categories: ['Nahwu', 'Shorof', 'Live Zoom'],
    level: 'Semua Tingkat',
    arabic: 'النحو والصرف',
    meetings: '8 Pertemuan',
    schedule: 'Sabtu & Minggu · 19.30–20.30 WIB',
    price: 'Rp50.000',
    priceNote: 'Sekali bayar sampai 8 pertemuan',
    type: 'Live Zoom',
    pastel: '#fff3b0',
    desc: 'Kelas tata bahasa inti untuk memahami struktur kalimat Arab dan perubahan bentuk kata, fondasi utama untuk bisa membaca kitab kuning. Bagian dari Kursus Mahir Bahasa Arab Santri Pedia.',
    curriculum: [
      'Pengantar kalam dan pembagian kata',
      'I\u2019rab dan tanda-tandanya',
      'Jumlah ismiyyah dan fi\u2019liyyah',
      'Fa\u2019il, maf\u2019ul bih, dan idhafah',
      'Pengantar tashrif: fi\u2019il madhi, mudhari\u2019, dan amr',
      'Wazan dan perubahan bentuk kata',
      'Latihan bedah kalimat dari kitab',
      'Evaluasi dan latihan penutup',
    ],
    requirements: ['Bisa membaca Al-Qur\u2019an dasar', 'Memiliki HP atau laptop', 'Berusia minimal 12 tahun'],
  },
  {
    slug: 'balaghah',
    image: '/images/kelas-balaghah.jpg',
    title: 'Kelas Balaghah',
    category: 'Balaghah',
    categories: ['Balaghah', 'Live Zoom'],
    level: 'Lanjutan',
    arabic: 'البلاغة',
    meetings: '4 Pertemuan',
    schedule: 'Setiap Rabu · 19.30–20.30 WIB',
    price: 'Menunggu batch baru',
    priceNote: 'Harga diumumkan saat pendaftaran batch berikutnya dibuka',
    type: 'Live Zoom',
    pastel: '#dff7ec',
    desc: 'Kelas Balaghah online membahas Ilmu Bayan: keindahan dan ketepatan makna di balik susunan kalimat Arab. Cocok untuk yang sudah memiliki dasar Nahwu Shorof.',
    curriculum: [
      'Pertemuan 1: Tasybih',
      'Pertemuan 2: Isti\u2019arah',
      'Pertemuan 3: Majaz Mursal',
      'Pertemuan 4: Kinayah',
    ],
    requirements: ['Memiliki dasar Nahwu Shorof', 'Memiliki HP atau laptop'],
  },
  {
    slug: 'debat-bahasa-arab',
    image: '/images/kelas-debat.jpg',
    title: 'Pelatihan Debat Bahasa Arab',
    category: 'Debat',
    categories: ['Muhadatsah', 'Live Zoom'],
    level: 'Semua Tingkat',
    arabic: 'المناظرة العلمية',
    meetings: '4 Pertemuan',
    schedule: 'Setiap Kamis · 20.00–21.00 WIB',
    price: 'Menunggu batch baru',
    priceNote: 'Harga diumumkan saat pendaftaran batch berikutnya dibuka',
    type: 'Live Zoom',
    pastel: '#ddf4ff',
    desc: 'Pelatihan debat Bahasa Arab (munadharah ilmiyyah): berbicara dengan percaya diri, berargumentasi dengan kuat. Terbuka untuk pemula, dibimbing mentor berpengalaman.',
    curriculum: [
      'Pengantar debat Bahasa Arab dan adab berdebat',
      'Menyusun argumen dan sanggahan',
      'Kosakata dan ungkapan khas debat',
      'Simulasi debat dan evaluasi',
    ],
    requirements: ['Berani praktik berbicara', 'Memiliki HP atau laptop'],
  },
];

export const facilities = ['Tutor kompeten', 'Maks 30 peserta per kelas', 'Konsultasi gratis', 'Rekaman kelas', 'Modul dari tutor', 'E-Sertifikat'];

export const features = [
  {
    title: 'Rekaman Kelas Tersimpan',
    text: 'Berhalangan ikut live? Seluruh rekaman tersimpan di akunmu dan bisa diputar ulang kapan pun, jadi tidak ada materi yang terlewat.',
    mock: 'rekaman',
  },
  {
    title: 'Modul & Pustaka Digital',
    text: 'Modul dari tutor terdokumentasi rapi dalam pustaka digital. Tidak wajib membeli kitab — materi disiapkan tutor untuk setiap pertemuan.',
    mock: 'modul',
  },
  {
    title: 'Progres Belajar',
    text: 'Perkembangan belajarmu terpantau terstruktur: pertemuan yang sudah diikuti, materi yang sudah dibuka, dan evaluasi yang sudah dikerjakan.',
    mock: 'progres',
  },
  {
    title: 'Sertifikat Kelas',
    text: 'Setiap kelas yang kamu selesaikan disertai e-sertifikat bernama kamu sendiri, siap diunduh dari dashboard.',
    mock: 'sertifikat',
  },
];

export const platforms = ['Zoom', 'Grup WhatsApp', 'Rekaman', 'Modul PDF', 'E-Sertifikat', 'Kuis'];

export const jadwal = [
  { kelas: 'Kelas Muhadatsah', hari: 'Senin & Selasa', jam: '19.30–20.30 WIB', slug: 'muhadatsah' },
  { kelas: 'Kelas Nahwu Shorof', hari: 'Sabtu & Minggu', jam: '19.30–20.30 WIB', slug: 'nahwu-shorof' },
];

export const testimonials = [
  { name: 'Fadlilah Sayyidatul Auliya', city: 'Jombang', text: 'Senang sekali ikut kelas Muhadatsah di Santri Pedia. Penjelasan tutornya mudah diikuti dan bikin berani praktik bicara.', pastel: '#ddf4ff' },
  { name: 'Santi Apriyanti', city: 'Cianjur', text: 'Metode mengajarnya enak dipahami. Materi tata bahasanya disampaikan bertahap, cocok untuk yang baru mulai.', pastel: '#fff3b0' },
  { name: 'Muhajir', city: 'Bombana', text: 'Belajar Bahasa Arab jadi lebih terarah. Ada rekamannya juga, jadi bisa mengulang materi yang belum paham.', pastel: '#dff7ec' },
  { name: 'Farah Auliya', city: 'Bekasi', text: 'Kelasnya bermanfaat untuk percakapan maupun tata bahasa. Tutornya semangat dan kelasnya tidak membosankan.', pastel: '#ddf4ff' },
];

export const faq = [
  { q: 'Saya pemula, boleh ikut kelasnya?', a: 'Boleh. Kelas Muhadatsah dan Nahwu Shorof terbuka untuk semua tingkat, termasuk pemula yang baru mulai belajar Bahasa Arab. Syarat dasarnya bisa membaca Al-Qur\u2019an, memiliki HP atau laptop, dan berusia minimal 12 tahun.' },
  { q: 'Apakah wajib membeli kitab?', a: 'Tidak wajib. Tutor menyiapkan modul materi untuk setiap pertemuan, jadi kamu bisa langsung belajar tanpa harus membeli kitab terlebih dahulu.' },
  { q: 'Kalau ketinggalan sesi live bagaimana?', a: 'Tenang, setiap sesi live direkam. Rekaman tersedia setelah kelas berlangsung dan bisa kamu putar ulang kapan pun, lengkap dengan rekap belajar.' },
  { q: 'Apakah ada sertifikatnya?', a: 'Ada. Peserta yang menyelesaikan kelas mendapatkan e-sertifikat, dan peserta berprestasi berkesempatan mendapat apresiasi khusus dari Santri Pedia.' },
  { q: 'Bagaimana cara membayar dan mendaftar?', a: 'Pilih kelas di halaman Kelas, lalu klik Daftar. Kamu akan diarahkan ke WhatsApp admin Santri Pedia untuk konfirmasi pendaftaran dan pembayaran. Kursus Mahir Bahasa Arab biayanya Rp50.000 per kelas sampai 8 pertemuan.' },
];
