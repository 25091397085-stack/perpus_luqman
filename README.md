# Sistem Informasi Perpustakaan (RPL)

Aplikasi manajemen perpustakaan modern berbasis web yang dibangun menggunakan Laravel, React, Inertia.js, dan Tailwind CSS.

---

## 🔗 Pintasan Cepat Dokumen Baru
* 📄 [**Dokumentasi Pembaruan Sistem Lengkap (documentation.md)**](documentation.md) — Rincian teknis perbaikan UI/UX, penanganan status peminjaman, otomatisasi denda real-time, dan pembatasan peran anggota.
* 📝 [**Draft Proposal Pengajuan Proyek (proposal_pengajuan_proyek.md)**](docs/proposal_pengajuan_proyek.md) — Draf proposal lengkap pengajuan proyek Sistem Informasi Manajemen Perpustakaan (SIPERPUS).

---

## ⭐ Fitur Utama
Sistem ini dilengkapi dengan modul-modul berikut untuk mengotomatiskan layanan perpustakaan secara menyeluruh:

### 1. Modul Anggota (Member Portal)
* **Katalog Buku Responsif:** Pencarian buku, filter berdasarkan kategori, serta tampilan cover buku dinamis dengan rasio `aspect-[2/3]` presisi dan tampilan card yang menempel rapi tanpa celah (*flush*).
* **Alur Pengajuan Pinjam:** Anggota dapat mengajukan peminjaman buku secara digital. Tombol *"Ajukan Pinjam"* otomatis berubah menjadi status **Diajukan**, **Dipinjam**, atau **Terlambat** sesuai kondisi transaksi aktif.
* **Riwayat Peminjaman:** Laporan riwayat transaksi aktif dan pengembalian buku.
* **Menu Denda Saya (`/my-fines`):** Menampilkan tagihan denda keterlambatan belum lunas (merah) dan denda lunas (hijau) beserta petunjuk pembayaran tunai/non-tunai di meja pelayanan secara instan.

### 2. Modul Admin / Pustakawan (Admin Portal)
* **Manajemen Buku & Kategori:** Kelola data buku beserta kategori pendukungnya.
* **Unggah Cover Buku:** Admin dapat mengunggah dan memperbarui file gambar cover buku secara langsung dari form tambah/edit buku.
* **Manajemen Anggota:** Registrasi, pembuatan kode unik anggota otomatis, dan pemantauan akun anggota.
* **Manajemen Transaksi & Persetujuan:** Persetujuan pengajuan pinjam oleh pustakawan, pencatatan tanggal pengembalian, dan konfirmasi pembayaran denda keterlambatan.

### 3. Otomatisasi & Keamanan Sistem
* **Pengecekan Keterlambatan Real-Time:** Keterlambatan pengembalian buku dihitung secara otomatis setiap kali halaman katalog, pinjaman, atau denda diakses oleh anggota menggunakan `OverdueService::processOverdue()`.
* **Sinkronisasi Profil:** Pembaruan nama/email di profil user otomatis tersinkronisasi ke tabel `members`.
* **Keamanan Berbasis Peran (*Role-Based Access Control*):** Menyembunyikan menu konfigurasi denda/hari pinjam ("Perpustakaan") serta tombol hapus akun mandiri bagi anggota non-admin untuk melindungi integritas transaksi aktif.

---

## 📂 Dokumentasi Desain Sistem
Untuk melihat pemodelan teknis seperti **Data Flow Diagram (DFD)**, **Activity Diagram**, dan **Use Case Diagram**, silakan buka dokumen berikut:

👉 [**Dokumentasi Desain Sistem (DFD, Activity, Use Case)**](docs/system_design.md)

---

## 🚀 Cara Menjalankan

### Menggunakan Docker (Rekomendasi)
1. Build container:
   ```bash
   docker compose build
   ```
2. Jalankan aplikasi:
   ```bash
   docker compose up -d
   ```

### Manual (Lokal)
1. Pastikan ekstensi SQLite terpasang:
   ```bash
   sudo apt install php-sqlite3
   ```
2. Install dependensi composer & npm:
   ```bash
   composer install
   npm install
   ```
3. Jalankan migrasi database & seed data:
   ```bash
   php artisan migrate:fresh --seed
   ```
4. Jalankan Vite compiler:
   ```bash
   npm run dev
   # Atau untuk build produksi:
   npm run build
   ```
5. Jalankan server Laravel:
   ```bash
   php artisan serve
   ```
