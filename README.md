# SaintekRepo — Digital Repository Fakultas Sains dan Teknologi (FST)

**SaintekRepo** adalah aplikasi web repositori karya ilmiah digital Fakultas Sains dan Teknologi (FST) untuk mengelola, mencari, membaca pratinjau PDF secara langsung (*embedded PDF reader*), menyalin sitasi (APA), dan mengunduh koleksi **Jurnal, Skripsi, Penelitian, Artikel, dan Laporan** dari **8 Program Studi FST** secara terstruktur dan responsif (Desktop & Mobile).

Paket proyek ini sudah dilengkapi **19 dokumen sampel PDF asli** (`storage/uploads/` & `prisma/sample-pdfs/`) beserta dump database siap impor di `database/fst_repository.sql`.

---

## Ringkasan Dataset Sampel (19 Dokumen Asli)

- **8 Program Studi FST (ID & EN):** `TI` (3), `KIM` (3), `AGR` (3), `SI` (2), `MTK` (2), `FIS` (2), `BIO` (2), `TP` (2) — **Total: 19 dokumen**.
- **5 Kategori Karya Ilmiah:** `SKRIPSI` (8), `JURNAL` (6), `ARTIKEL` (3), `PENELITIAN` (1), `LAPORAN` (1) — **Total: 19 dokumen**.

---

## Fitur Utama & Bonus

### Fitur Utama
1. **Upload PDF Lokal Aman** — Validasi ketat ekstensi `.pdf`, MIME `application/pdf`, *magic bytes* `%PDF`, ukuran maks. 15MB, penamaan aman berbasis UUID di `storage/uploads/`, serta proteksi anti *path traversal*.
2. **CRUD Dokumen Lengkap** — Tambah, baca, ubah metadata/ganti file PDF, dan hapus dokumen (termasuk penghapusan file fisik otomatis) dengan validasi kepemilikan atau peran `ADMIN`.
3. **Pencarian, Filter & Sorting** — Pencarian `q` (judul, penulis, tahun, kata kunci), 1-click *category pills*, filter program studi, toggle tampilan Grid/List, serta pengurutan (*terbaru, terlama, terpopuler, terbanyak diunduh, tahun, judul A–Z*).
4. **Klasifikasi 5 Kategori & 8 Program Studi FST (ID/EN)**.
5. **Embedded PDF Preview Reader** — Pratinjau PDF `inline` langsung di halaman detail dokumen (layout 2 kolom dengan *sticky sidebar* di desktop, tombol *Buka PDF Layar Penuh* di HP), auto-refresh saat file diperbarui, serta tombol **Salin Sitasi (APA)**.
6. **Autentikasi JWT HTTP-Only Cookie & RBAC** — Login, registrasi, logout, dan proteksi rute via `src/middleware.ts` (`/admin` khusus `ADMIN`, `/dashboard` untuk `USER` & `ADMIN`).
7. **Language Switcher (ID / EN)** — Penggantian bahasa Indonesia/Inggris secara instan tanpa reload halaman (berbasis React Context & cookie).
8. **Manajemen Pengguna (Admin)** — Daftar user, pencarian (debounce 300ms), pagination, ubah peran (`ADMIN`/`USER`), dan hapus user.

### Fitur Bonus
- **Dashboard Statistik Interaktif (Recharts)** — Grafik distribusi dokumen per Kategori, per Program Studi, proporsi kategori, dan 5 dokumen terpopuler.
- **Download PDF & Counter Otomatis** — Unduh `attachment` yang otomatis menambah `downloadCount`.
- **Bookmark Dokumen** — Simpan & kelola daftar dokumen favorit di Dashboard User.
- **Rating (1–5 Bintang) & Komentar** — Ulasan pembaca unik per user dan dokumen lengkap dengan rata-rata rating.
- **Pagination** — Navigasi halaman pada Katalog Beranda maupun tabel Panel Admin.
- **Riwayat Akses (`AccessHistory`)** — Pencatatan otomatis aktivitas `VIEW` dan `DOWNLOAD` yang dapat difilter di Dashboard User.

---

## Tech Stack

- **Framework:** Next.js 15.5 (App Router, TypeScript, Turbopack), React 19
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Lucide Icons, Recharts 3
- **Database & ORM:** MySQL / MariaDB, Prisma ORM 6 (`prisma/schema.prisma`)
- **Keamanan & Validasi:** `jose` (JWT HTTP-Only Cookie), `bcryptjs`, `zod`

---

## Prasyarat

- **Node.js** v20+ dan **npm**
- **MySQL / MariaDB** (XAMPP, Laragon, atau Docker) berjalan di port `3306`

---

## Cara Menjalankan Proyek

### 1. Instalasi & Konfigurasi Environment
```bash
npm install
cp .env.example .env
```
Sesuaikan `DATABASE_URL` dan `JWT_SECRET` pada file `.env` (default sudah cocok untuk XAMPP/Laragon `root` tanpa password):
```env
DATABASE_URL="mysql://root:@localhost:3306/fst_repository"
JWT_SECRET="ganti-dengan-secret-jwt-yang-panjang-dan-acak-minimal-32-karakter"
JWT_EXPIRES_IN_SECONDS="604800"
NEXT_PUBLIC_APP_NAME="SaintekRepo — FST Digital Repository"
```

### 2. Setup Database MySQL (Pilih Salah Satu Opsi)

#### Opsi A — Import Langsung `database/fst_repository.sql` (Tercepat)
1. Buat database baru bernama `fst_repository` (`utf8mb4_unicode_ci`), lalu impor file `database/fst_repository.sql`:
   - **Via phpMyAdmin (XAMPP/Laragon):** Buat database `fst_repository` → tab **Import** → pilih `database/fst_repository.sql` → klik **Import / Go**.
   - **Via Terminal / MySQL CLI:**
     ```bash
     mysql -u root -e "CREATE DATABASE IF NOT EXISTS fst_repository CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     mysql -u root fst_repository < database/fst_repository.sql
     ```
2. Generate Prisma Client:
   ```bash
   npm run db:generate
   ```

#### Opsi B — Sinkronisasi Skema & Seeding Otomatis via Prisma
Pastikan server MySQL aktif, lalu jalankan:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```
*(Perintah `db:seed` membaca `prisma/seed-data.json`, memasukkan 2 akun demo, 8 Program Studi FST, 19 dokumen sampel asli dari `prisma/sample-pdfs/` ke `storage/uploads/`, serta contoh Bookmark, Review, dan Access History awal.)*

### 3. Jalankan Aplikasi
```bash
# Mode Development
npm run dev

# Mode Production
npm run build
npm run start
```
Buka browser di **`http://localhost:3000`**.

---

## Akun Demo

| Peran | Email | Kata Sandi | Hak Akses |
|---|---|---|---|
| **Administrator** | `admin@fst.ac.id` | `AdminFST123!` | Katalog, PDF Reader, Dashboard, **Panel Admin (Statistik Recharts, CRUD Dokumen, Manajemen User)** |
| **Mahasiswa / User** | `mahasiswa@fst.ac.id` | `UserFST123!` | Katalog, PDF Reader, Bookmark, Rating/Ulasan, **Dashboard User (Bookmark, Riwayat Akses, Unggah Dokumen)** |

---

## Menambahkan Data PDF Sampel Baru (`prisma/seed-data.json`)

1. Letakkan file PDF asli ke folder `prisma/sample-pdfs/`.
2. Tambahkan entri metadata dokumen ke array `"documents"` di `prisma/seed-data.json` dengan mengisi `"sourceFile": "prisma/sample-pdfs/nama-file.pdf"`.
3. Jalankan `npm run db:seed`.
