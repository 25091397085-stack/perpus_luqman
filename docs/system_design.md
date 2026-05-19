# Dokumentasi Desain Sistem Perpustakaan

Dokumen ini berisi rancangan teknis aplikasi perpustakaan, termasuk DFD, Activity Diagram, Use Case Diagram, ERD, dan Desain Migrasi Database. Seluruh diagram pada dokumen ini disajikan menggunakan format native **Mermaid.js** agar dapat dirender secara dinamis di editor Markdown modern.

---

## 1. Use Case Diagram

Menunjukkan fungsi utama yang dapat dilakukan oleh Pustakawan/Admin dalam mengelola sistem perpustakaan.

```mermaid
graph LR
    admin["Admin / Pustakawan (Actor)"]
    
    subgraph Sistem["Sistem Informasi Perpustakaan"]
        uc_books("Kelola Data Buku")
        uc_categories("Kelola Kategori Buku")
        uc_members("Kelola Data Member")
        uc_borrow("Transaksi Peminjaman")
        uc_return("Transaksi Pengembalian")
        uc_fines("Kelola Denda")
        uc_settings("Kelola Pengaturan")
    end

    admin --> uc_books
    admin --> uc_categories
    admin --> uc_members
    admin --> uc_borrow
    admin --> uc_return
    admin --> uc_fines
    admin --> uc_settings
```

---

## 2. Data Flow Diagrams (DFD)

### DFD Level 0 (Context Diagram)
Context Diagram menyajikan interaksi batas sistem antara entitas luar (Admin/Pustakawan) dengan entitas utama sistem perpustakaan secara makro.

```mermaid
graph LR
    admin["Admin / Pustakawan"]
    system[["Sistem Informasi Perpustakaan"]]

    admin -- "Input Data Buku & Kategori" --> system
    admin -- "Registrasi Member" --> system
    admin -- "Input Transaksi Peminjaman" --> system
    admin -- "Validasi Pengembalian" --> system

    system -- "Info Ketersediaan Buku" --> admin
    system -- "Rekap Transaksi & Denda" --> admin
```

### DFD Level 1 (Overview Diagram)
Overview Diagram mendetailkan proses internal sistem, aliran data masuk/keluar, serta data store penyimpanan data.

```mermaid
graph LR
    admin["Admin / Pustakawan"]
    
    subgraph DataStore["Data Store"]
        db_books[("D1: Books / Categories")]
        db_members[("D2: Members")]
        db_borrowings[("D3: Borrowings")]
        db_fines[("D4: Fines")]
    end

    p1("P1: Kelola Katalog & Member")
    p2("P2: Transaksi Peminjaman")
    p3("P3: Transaksi Pengembalian")
    p4("P4: Penanganan Denda")

    %% Alur P1
    admin -- "Input Buku/Member" --> p1
    p1 -- "Simpan Data Buku" --> db_books
    p1 -- "Simpan Data Member" --> db_members

    %% Alur P2
    admin -- "Catat Peminjaman" --> p2
    db_books -- "Cek Stok" --> p2
    db_members -- "Validasi ID" --> p2
    p2 -- "Simpan Record Pinjaman" --> db_borrowings

    %% Alur P3
    admin -- "Input Pengembalian" --> p3
    db_borrowings -- "Cek Durasi Pinjam" --> p3
    p3 -- "Update Status (Selesai)" --> db_borrowings
    p3 -- "Teruskan data jika Terlambat" --> p4

    %% Alur P4
    p4 -- "Simpan/Update Denda" --> db_fines
    db_fines -- "Laporan Denda" --> admin
```

---

## 3. Activity Diagrams (Alur Kerja)

### Activity Diagram: Transaksi Peminjaman Buku
Menggambarkan runtutan aktivitas yang dilakukan oleh Pustakawan ketika mencatatkan peminjaman buku oleh anggota.

```mermaid
flowchart TD
    Start([Mulai]) --> Form[Pustakawan Membuka Form Peminjaman]
    Form --> Input[Input ID Member dan ID Buku]
    Input --> Date[Input Tanggal Pinjam dan Tanggal Kembali]
    Date --> Decision{Apakah Data Valid?}
    
    Decision -- Ya --> Save[Sistem Mencatat Data Peminjaman]
    Save --> Status[Set Status Peminjaman = 'Borrowed']
    Status --> Stock[Kurangi Stok Buku di Database]
    Stock --> Success[Tampilkan Pesan Berhasil]
    Success --> End([Selesai])
    
    Decision -- Tidak --> Error[Tampilkan Pesan Error]
    Error --> End
```

### Activity Diagram: Pengembalian & Penanganan Denda
Menggambarkan runtutan evaluasi peminjaman ketika buku dikembalikan dan perhitungan denda otomatis jika terlambat.

```mermaid
flowchart TD
    Start([Mulai]) --> Update[Pustakawan Update Status Peminjaman]
    Update --> Calc[Sistem Menghitung Selisih Hari <br> Sekarang - Jatuh Tempo]
    Calc --> Decision{Apakah Terlambat?}
    
    Decision -- Ya --> Overdue[Sistem Update Status = 'Overdue']
    Overdue --> Fine[Hitung Denda <br> Base Fine + Mingguan]
    Fine --> Record[Buat Record Denda 'Unpaid']
    Record --> AddStock
    
    Decision -- Tidak --> Returned[Sistem Update Status = 'Returned']
    Returned --> AddStock
    
    AddStock[Tambah Stok Buku di Database] --> Show[Tampilkan Status Akhir]
    Show --> End([Selesai])
```

---

## 4. Entity Relationship Diagram (ERD)

Struktur basis data relasional beserta relasi kardinalitas antar entitas pembentuk sistem.

```mermaid
erDiagram
    users {
        bigint id PK
        string name
        string email
        string password
        timestamp created_at
        timestamp updated_at
    }
    categories {
        bigint id PK
        string name
        text description
        timestamp created_at
        timestamp updated_at
    }
    books {
        bigint id PK
        string title
        string author
        string publisher
        integer published_year
        bigint category_id FK
        integer stock
        timestamp created_at
        timestamp updated_at
    }
    members {
        bigint id PK
        string name
        string email
        string phone
        text address
        string status
        timestamp created_at
        timestamp updated_at
    }
    borrowings {
        bigint id PK
        bigint member_id FK
        bigint book_id FK
        date borrow_date
        date due_date
        date return_date
        string status
        timestamp created_at
        timestamp updated_at
    }
    fines {
        bigint id PK
        bigint borrowing_id FK
        decimal amount
        string status
        timestamp paid_at
        timestamp created_at
        timestamp updated_at
    }

    categories ||--o{ books : "has"
    books ||--o{ borrowings : "borrowed in"
    members ||--o{ borrowings : "makes"
    borrowings ||--o| fines : "incurs"
```

---

## 5. Desain Migrasi Database (Migration Schema)

1. **`users`** (Admin / Pustakawan)
   - `id` (PK, BigInt)
   - `name` (string)
   - `email` (string, unique)
   - `password` (string)
   - `timestamps`

2. **`categories`**
   - `id` (PK, BigInt)
   - `name` (string)
   - `description` (text, nullable)
   - `timestamps`

3. **`books`**
   - `id` (PK, BigInt)
   - `title` (string)
   - `author` (string)
   - `publisher` (string)
   - `published_year` (year)
   - `category_id` (FK to categories.id)
   - `stock` (integer)
   - `timestamps`

4. **`members`**
   - `id` (PK, BigInt)
   - `name` (string)
   - `email` (string, unique)
   - `phone` (string)
   - `address` (text)
   - `status` (enum: active, inactive)
   - `timestamps`

5. **`borrowings`**
   - `id` (PK, BigInt)
   - `member_id` (FK to members.id)
   - `book_id` (FK to books.id)
   - `borrow_date` (date)
   - `due_date` (date)
   - `return_date` (date, nullable)
   - `status` (enum: borrowed, returned, overdue)
   - `timestamps`

6. **`fines`**
   - `id` (PK, BigInt)
   - `borrowing_id` (FK to borrowings.id)
   - `amount` (decimal)
   - `status` (enum: unpaid, paid)
   - `paid_at` (timestamp, nullable)
   - `timestamps`
