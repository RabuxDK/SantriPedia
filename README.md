# Santri Pedia

Website demo Santri Pedia — Kelas Tata Bahasa Arab online (bimbel online: kelas live Zoom + rencana video eksklusif berbayar), dibangun dengan Astro 7, Tailwind CSS v4, dan React 19, terhubung ke RabuxID Headless CMS (slug `santripedia`, CMS-first dengan fallback lokal di `src/data/site.ts`).

Desain: sistem Say Briefly (Refero) yang disesuaikan dengan warna Instagram @santri_pedia.id — navy #042C60, kertas biru muda #F4F9FF, stabilo kuning #FFE95C, biru #1CB0F6. Font: Bricolage Grotesque 800 (headline), Inter (UI), Amiri (Arab).

## Halaman
- `/` Beranda: hero, dua format belajar, 3 langkah, katalog kelas, fitur, platform, jadwal, testimoni, FAQ
- `/kelas` Katalog lengkap + penjelasan Video Eksklusif (sistem berbayar menyusul)
- `/kelas/[slug]` Detail kelas: muhadatsah, nahwu-shorof, balaghah, debat-bahasa-arab
- `/daftar` Form pendaftaran demo — submit membuka WhatsApp admin

## Data
Harga dan jadwal kelas mengikuti publikasi Instagram Santri Pedia: Kursus Mahir Bahasa Arab Rp50.000/kelas sampai 8 pertemuan via Zoom. Nama tutor, harga Balaghah/Debat batch berikutnya, dan produk video eksklusif belum dikonfirmasi klien sehingga tidak dikarang.

## Pengembangan
```bash
bun install
npm run dev
npm run build
```
