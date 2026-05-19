# Dokumentasi Sistem & Draft Proposal Proyek

Selamat datang di dokumentasi pengembang dan pengguna perpustakaan. Dokumen ini merangkum seluruh pembaruan sistem terkini serta menyediakan akses cepat ke draf proposal pengajuan proyek perpustakaan.

---

## 🔗 Pintasan Cepat (Shortcut)
* **[Draft Proposal Pengajuan Proyek (Proposal Proyek)](file:///c:/Users/LENOVO/Documents/PERKULIAHAN%20KRISTINA%20INA%20HELAN/Luqman/RPL-perpustakaan/docs/proposal_pengajuan_proyek.md)**
  *Berisi susunan lengkap proposal pengajuan sistem informasi perpustakaan (SIPERPUS) mulai dari Ringkasan Eksekutif hingga Manajemen Risiko beserta tautan panduan Asana & PMI.*

---

## 🛠️ Dokumentasi Pembaruan Sistem Terkini

Kami baru saja melakukan serangkaian pembaruan fitur (*features*), peningkatan estetika (*UI/UX*), dan penguatan keamanan (*access control*) pada aplikasi perpustakaan ini. Berikut adalah daftar perubahan selengkapnya:

### 1. Katalog & Detail Buku (UI/UX)
* **Perbaikan Celah Spasi Atas Card Buku:**
  Menghilangkan celah putih/krem tidak terpakai di atas cover buku pada Card katalog dengan menerapkan override `pt-0 gap-0 pb-4` pada komponen `<Card>` di `page.tsx`. Sekarang cover buku menempel penuh ke bingkai atas.
* **Redesain Dialog Detail Buku:**
  * Ukuran dialog diperlebar menjadi `sm:max-w-[780px]` agar tampilan deskripsi dan sinopsis buku terasa luas.
  * Rasio cover buku pada dialog dikunci ke rasio klasik **`aspect-[2/3]`** dengan lebar tetap **`240px`** untuk mencegah gambar cover terdistorsi (*stretched*) saat dimuat.

### 2. Alur Pengajuan Pinjam & Status Peminjaman
* **Label Status Dinamis (Card & Dialog):**
  Menggantikan tombol *"Ajukan Pinjam"* dengan label status non-interaktif sesuai dengan kondisi transaksi peminjaman anggota:
  * **Diajukan / Sudah Diajukan** (Warna Amber/Jingga) jika peminjaman berstatus `pending` (menunggu persetujuan pustakawan).
  * **Dipinjam / Sedang Dipinjam** (Warna Biru) jika buku sedang aktif dipinjam oleh anggota tersebut.
  * **Terlambat / Terlambat Mengembalikan** (Warna Merah berkedip/pulsing) jika pengembalian buku melewati batas tanggal kembali.
* **Efek Visual Buku Terlambat:**
  Menambahkan overlay banner merah mencolok di bagian bawah cover buku bertuliskan *"Terlambat Mengembalikan!"* dan menyalakan border card berwarna merah cerah apabila buku yang dipinjam anggota tersebut terlambat dikembalikan.

### 3. Otomatisasi & Pengecekan Keterlambatan Real-Time
* **Sinkronisasi Otomatis:**
  Pengecekan keterlambatan pengembalian buku kini berjalan secara otomatis di belakang layar setiap kali halaman Katalog Buku, Riwayat Pinjam, atau Denda Saya dibuka oleh anggota. Sistem memanggil metode `OverdueService::processOverdue()` secara real-time guna memastikan tagihan denda dan status keterlambatan selalu *up-to-date*.

### 4. Halaman Riwayat Denda Anggota
* **Fitur Baru (Route `/my-fines`):**
  Menyediakan halaman ringkasan dan riwayat denda personal bagi anggota. Halaman ini memuat:
  * Total akumulasi denda yang belum dibayar (merah) dan denda yang telah lunas (hijau).
  * Panel petunjuk pembayaran denda di meja pelayanan perpustakaan dengan menunjukkan kode anggota.
  * Tabel riwayat denda lengkap dengan nama buku, batas kembali, tanggal dikembalikan, nominal denda, serta status pembayaran.
* **Menu Sidebar:**
  Menambahkan pintasan navigasi **"Denda Saya"** pada sidebar anggota yang menggunakan ikon kartu kredit (`CreditCard`).

### 5. Pengaturan Akun & Sinkronisasi Data Anggota
* **Sinkronisasi Data Anggota Otomatis:**
  Ketika pengguna memperbarui data profil nama atau alamat email pada menu pengaturan profil, sistem secara otomatis mensinkronisasikan perubahan tersebut ke record terkait di tabel `members` melalui `ProfileController.php`.
* **Proteksi Fitur untuk Anggota:**
  * **Sembunyikan Menu Perpustakaan:** Tab pengaturan "Perpustakaan" (konfigurasi jangka waktu pinjam dan denda) disembunyikan dari anggota non-admin.
  * **Sembunyikan Tombol Hapus Akun:** Fitur penghapusan akun mandiri (`<DeleteUser />`) dinonaktifkan untuk anggota biasa demi mencegah hilangnya pertanggungjawaban transaksi buku yang sedang dipinjam.
