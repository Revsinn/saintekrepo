# HANDOFF TEKNIS — MODUL TUTORIAL SAINTEKREPO (UNTUK WINDY)

Dokumen ini merupakan bahan baku teknis lengkap dan akurat (diambil langsung dari kode proyek yang telah lolos build) untuk penyusunan **Modul Tutorial (.docx & .pdf)** aplikasi web **SaintekRepo — Digital Repository Fakultas Sains dan Teknologi (FST)**.

---

## 1. Identitas Aplikasi & Tech Stack

| Atribut | Keterangan |
|---|---|
| **Nama Aplikasi** | **SaintekRepo** |
| **Subjudul** | Digital Repository Fakultas Sains dan Teknologi (FST) |
| **Tujuan** | Platform repositori karya ilmiah terbuka (*open-access*) untuk pencarian, pratinjau PDF, pengunduhan, pengunggahan, pengarsipan, dan analitik dokumen akademik FST (Jurnal, Skripsi, Penelitian, Artikel, dan Laporan). |
| **Arsitektur** | Full-stack Monolith Modular berbasis Next.js App Router (SSR + REST API Route Handlers + Edge Middleware) dengan penyimpanan file PDF lokal (`storage/uploads/` atau `UPLOAD_DIR` untuk cloud volume), PDF streaming 64 KB hemat RAM, dan relasional MySQL via Prisma ORM. |
| **Desain UI/UX** | **Academic Editorial Modern** (tipografi *Newsreader Serif* + *Geist Sans* + *Geist Mono*, Editorial Light Hero ber-grid arsitektural, 1-Click Category Pills, Grid/List View, Detail Dokumen 2 Kolom + Sticky Sidebar & Salin Sitasi APA, Split-Screen Auth), responsif Desktop & Handphone (*mobile card view* di Panel Admin, tombol *Buka PDF Layar Penuh* di HP, logo SVG kustom + favicon). |
| **Dataset Final** | **19 dokumen PDF sampel asli** (`doc-fst-01` s.d. `doc-fst-19`) mencakup seluruh **8 Program Studi FST** & **5 Kategori**, lengkap dengan dump SQL siap impor di `database/fst_repository.sql`. |

### Daftar Tech Stack & Versi (`package.json`)

| Kategori | Paket / Teknologi | Versi (`package.json`) | Fungsi Utama |
|---|---|---|---|
| **Framework & Runtime** | `next` (App Router + Turbopack) | `15.5.29` | Framework full-stack React, SSR, Route Handlers, dan Middleware |
| | `react` & `react-dom` | `19.1.0` | Pustaka UI berbasis komponen |
| | `typescript` | `^5` | *Type-safety* menyeluruh (frontend, backend, dan Prisma) |
| **Styling & UI** | `tailwindcss` & `@tailwindcss/postcss` | `^4` | Utility-first CSS framework |
| | `shadcn/ui` (`components.json`: `new-york`) | — | Komponen UI modular (`Button`, `Card`, `Badge`, `Dialog`, `Table`, `Tabs`, dll.) |
| | `@radix-ui/react-slot` | `^1.5.1` | Komposisi komponen `asChild` pada `Button` |
| | `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css` | `^0.7.1`, `^2.1.1`, `^3.7.3`, `^1.4.0` | Variasi kelas Tailwind dan animasi UI |
| | `lucide-react` | `^1.88.0` | Set ikon vektor modern |
| **Database & ORM** | `prisma` & `@prisma/client` | `^6.19.3` | ORM *type-safe*, migrasi/push skema, dan seeding MySQL |
| | `tsx` | `^4.23.15` | Runner TypeScript untuk `prisma/seed.ts` |
| | MySQL / MariaDB (XAMPP / Laragon) | `8.x / 10.4+` | Database relasional utama (`fst_repository`) |
| **Keamanan & Validasi** | `jose` | `^6.3.0` | Signing & verifikasi JWT `HS256` (kompatibel Edge Runtime) |
| | `bcryptjs` (+ `@types/bcryptjs`) | `^3.0.3` (`^2.4.6`) | Hashing & verifikasi kata sandi (salt rounds 10) |
| | `zod` | `^4.6.7` | Validasi skema payload API (auth, metadata dokumen, ulasan, user) |
| **Visualisasi Data** | `recharts` | `^3.11.3` | Grafik interaktif Admin Panel (*BarChart* Kategori, *BarChart* Prodi, *PieChart*) |
| **Linting** | `eslint` & `eslint-config-next` | `^9` & `15.5.29` | Pemeriksaan kualitas kode standar Next.js |

---

## 2. Struktur Folder Proyek

```text
uas-pbp/
├── .dockerignore                         # Pengecualian file saat build Docker/Railway
├── .env.example                          # Template env (DATABASE_URL, JWT_SECRET, UPLOAD_DIR)
├── Dockerfile                            # Container build Node 20 + OpenSSL untuk deploy Railway/Docker
├── docker-entrypoint.sh                  # Auto db:push + 1x seed ke Volume saat boot pertama container
├── components.json                       # Konfigurasi shadcn/ui (style new-york, Tailwind v4)
├── next.config.ts                        # HTTP Security Headers & outputFileTracingExcludes
├── package.json                          # Dependensi & npm scripts (dev, build, start, db:push, db:seed)
├── README.md                             # Dokumentasi ringkas pengumpulan proyek
├── HANDOFF_MODUL_WINDY.md                # Dokumen bahan baku modul tutorial ini
├── database/
│   └── fst_repository.sql                # Dump MySQL siap impor (6 tabel, 8 Prodi, 19 PDF asli, user demo)
├── prisma/
│   ├── schema.prisma                     # Skema 6 model database MySQL + enum + index
│   ├── seed.ts                           # Seeder idempoten (User, 8 Prodi FST, 19 PDF asli, Interaksi)
│   ├── seed-data.json                    # Metadata JSON 8 Prodi FST & 19 dokumen sampel asli
│   └── sample-pdfs/                      # 19 file PDF sampel asli karya ilmiah FST
├── storage/
│   └── uploads/                          # Penyimpanan fisik file PDF lokal (19 PDF + upload baru berbasis UUID)
└── src/
    ├── middleware.ts                     # Proteksi RBAC Edge Runtime (/admin, /dashboard, /api/admin)
    ├── messages/
    │   ├── id.json                       # Kamus UI Bahasa Indonesia (185 key)
    │   └── en.json                       # Kamus UI Bahasa Inggris (185 key, 100% sinkron)
    ├── contexts/
    │   ├── auth-context.tsx              # State sesi user aktif & aksi logout
    │   ├── language-context.tsx          # i18n React Context + cookie fst_repo_lang (tanpa reload)
    │   └── toast-context.tsx             # Sistem notifikasi Toast (sukses/error/info)
    ├── lib/
    │   ├── prisma.ts                     # Singleton PrismaClient
    │   ├── jwt.ts                        # Helper JWT Edge-safe (jose + cookie HttpOnly)
    │   ├── auth.ts                       # Helper bcryptjs, getCurrentUser, requireAuth, requireAdmin
    │   ├── rate-limit.ts                 # In-memory rate limiter anti brute-force (login & register)
    │   ├── file-storage.ts               # Validasi ketat PDF (%PDF, MIME, 15MB), UPLOAD_DIR, streaming 64KB
    │   ├── format.ts                     # Format ukuran file, tanggal ID/EN, editorial badge, tipe DTO
    │   ├── utils.ts                      # Helper cn() untuk Tailwind
    │   └── validations/
    │       ├── auth.ts                   # Skema Zod login & register
    │       └── document.ts               # Skema Zod dokumen & rating/review
    ├── components/
    │   ├── brand/logo.tsx                # Logo SVG kustom SaintekRepo
    │   ├── layout/                       # Navbar (segmented toggle ID/EN + mobile menu) & Footer
    │   ├── ui/                           # Primitif shadcn/ui (button, card, badge, dialog, table, tabs, dll.)
    │   ├── catalog/catalog-client.tsx    # Beranda/Katalog (Editorial Hero, 1-Click Pills, Grid/List, Pagination)
    │   ├── documents/                    # DocumentCard, DocumentFormDialog, DocumentDetailClient (2-Col + APA)
    │   ├── dashboard/user-dashboard-client.tsx  # Dashboard User (Bookmark, Riwayat Akses, Dokumen Saya)
    │   └── admin/                        # AdminPanelClient (CRUD + Dynamic Recharts) & AdminStatsCharts
    └── app/
        ├── icon.svg                      # Favicon SVG kustom SaintekRepo
        ├── globals.css                   # Tema Academic Editorial (Newsreader + Geist, .bg-editorial-grid)
        ├── layout.tsx                    # Root layout + font Google + SSR hydration bahasa & sesi user
        ├── page.tsx                      # Beranda SSR (render instan 9 dokumen halaman pertama)
        ├── login/page.tsx                # Halaman Login Split-Screen + tombol demo cepat Admin/Mahasiswa
        ├── register/page.tsx             # Halaman Registrasi Split-Screen
        ├── documents/[id]/page.tsx       # Detail Dokumen 2 Kolom + PDF Reader + Sitasi APA + Review + Bookmark
        ├── dashboard/page.tsx            # Halaman Dashboard User (USER & ADMIN)
        ├── admin/page.tsx                # Halaman Panel Admin (khusus ADMIN)
        └── api/
            ├── auth/{login,register,logout,me}/route.ts  # Auth + Rate Limiter (login 10/m, register 5/m)
            ├── documents/route.ts                     # GET (search/filter/sort/paginate), POST (multipart)
            ├── documents/[id]/route.ts                # GET detail, PATCH (JSON/multipart), DELETE (+hapus file)
            ├── documents/[id]/file/route.ts           # GET ?mode=preview|download (64KB stream) + AccessHistory
            ├── documents/[id]/bookmark/route.ts       # GET, POST (toggle), DELETE bookmark
            ├── documents/[id]/reviews/route.ts        # GET, POST (upsert 1-5), DELETE review
            ├── bookmarks/route.ts                     # GET daftar bookmark user aktif
            ├── history/route.ts                       # GET & DELETE riwayat akses user aktif
            ├── stats/route.ts                         # GET agregasi KPI, kategori, prodi, top 5 (+Cache-Control)
            ├── study-programs/route.ts                # GET daftar 8 Program Studi FST (+Cache-Control)
            └── admin/users/{route.ts,[id]/route.ts}   # GET, PATCH role, DELETE user (khusus ADMIN)
```

---

## 3. Diagram Sistem (Mermaid)

Salin kode Mermaid berikut ke Mermaid Live Editor (`https://mermaid.live`) atau ekstensi Markdown/Draw.io untuk diekspor ke gambar PNG/SVG beresolusi tinggi ke dalam modul `.docx/.pdf`.

### 3.1 Entity Relationship Diagram (ERD — `prisma/schema.prisma`)

```mermaid
erDiagram
    users ||--o{ documents : "uploads (uploadedById)"
    study_programs ||--o{ documents : "categorizes (studyProgramId)"
    users ||--o{ bookmarks : "creates"
    documents ||--o{ bookmarks : "bookmarked_in"
    users ||--o{ reviews : "writes"
    documents ||--o{ reviews : "receives"
    users ||--o{ access_histories : "performs (nullable)"
    documents ||--o{ access_histories : "tracked_in"

    users {
        string id PK "cuid()"
        string name "VarChar(150)"
        string email UK "VarChar(191)"
        string passwordHash "VarChar(255)"
        enum role "ADMIN | USER"
        string nimNip "VarChar(50), nullable"
        datetime createdAt
        datetime updatedAt
    }

    study_programs {
        string id PK "cuid()"
        string code UK "TI, SI, MTK, FIS, KIM, BIO, AGR, TP"
        string nameId "VarChar(150)"
        string nameEn "VarChar(150)"
        datetime createdAt
        datetime updatedAt
    }

    documents {
        string id PK "cuid()"
        string title "VarChar(300)"
        string authors "VarChar(300)"
        int year
        text abstract
        string keywords "VarChar(500)"
        enum category "JURNAL | SKRIPSI | PENELITIAN | ARTIKEL | LAPORAN"
        string fileName "VarChar(255)"
        string filePath "VarChar(500)"
        int fileSize "bytes"
        int viewCount "default 0"
        int downloadCount "default 0"
        string studyProgramId FK
        string uploadedById FK
        datetime createdAt
        datetime updatedAt
    }

    bookmarks {
        string id PK "cuid()"
        string userId FK "UK(userId, documentId)"
        string documentId FK "UK(userId, documentId)"
        datetime createdAt
    }

    reviews {
        string id PK "cuid()"
        string userId FK "UK(userId, documentId)"
        string documentId FK "UK(userId, documentId)"
        int rating "1-5"
        text comment
        datetime createdAt
        datetime updatedAt
    }

    access_histories {
        string id PK "cuid()"
        string userId FK "nullable (SetNull)"
        string documentId FK "Cascade"
        enum action "VIEW | DOWNLOAD"
        datetime accessedAt
    }
```

### 3.2 Flowchart Alur Upload PDF → Preview / Download → `AccessHistory`

```mermaid
flowchart TD
    Start(["User / Admin Unggah Dokumen"]) --> AuthCheck{"Terautentikasi?\n(requireAuth)"}
    AuthCheck -- "Tidak" --> E401["HTTP 401 Unauthorized"]
    AuthCheck -- "Ya" --> ParseFD["Parse multipart/form-data\n(metadata + field 'file')"]
    ParseFD --> MetaValid{"Validasi Zod Metadata\n& Prodi di DB?"}
    MetaValid -- "Gagal" --> E400["HTTP 400 Validation Error"]
    MetaValid -- "Valid" --> PdfCheck{"Validasi Ketat PDF\n1. Ekstensi .pdf\n2. MIME application/pdf\n3. Ukuran <= 15MB\n4. Magic Bytes %PDF"}
    PdfCheck -- "Gagal" --> E400Pdf["HTTP 400 / 413 FileValidationError"]
    PdfCheck -- "Lolos" --> SaveFile["Simpan ke storage/uploads/<uuid>.pdf"]
    SaveFile --> InsertDB["Insert Record ke tabel documents (MySQL)"]
    InsertDB -- "Gagal DB" --> Rollback["Hapus file fisik (deletePdfFile)\nRollback agar tidak ada orphan file"]
    InsertDB -- "Sukses" --> Created["HTTP 201 Created\nDokumen Tampil di Katalog"]

    Created --> AccessReq["Pengunjung / User Buka\nGET /api/documents/[id]/file?mode=..."]
    AccessReq --> ReadDisk["Baca file aman\n(resolveSafeUploadPath anti-traversal)"]
    ReadDisk --> ModeCheck{"Query Parameter\nmode = ?"}
    ModeCheck -- "preview (default)" --> TxView["Prisma $transaction:\n1. documents.viewCount + 1\n2. Insert access_histories (action: VIEW)"]
    ModeCheck -- "download" --> TxDown["Prisma $transaction:\n1. documents.downloadCount + 1\n2. Insert access_histories (action: DOWNLOAD)"]
    TxView --> StreamInline["Response application/pdf\nContent-Disposition: inline\n(Tampil di Embedded PDF Reader)"]
    TxDown --> StreamAttach["Response application/pdf\nContent-Disposition: attachment\n(Unduh ke Perangkat)"]
```

---

## 4. Panduan Step-by-Step & Potongan Kode Inti

### 4.1 Setup Environment & Prisma MySQL

1. Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL` serta `JWT_SECRET`:
   ```env
   DATABASE_URL="mysql://root:@localhost:3306/fst_repository"
   JWT_SECRET="ganti-dengan-secret-jwt-yang-panjang-dan-acak-minimal-32-karakter"
   JWT_EXPIRES_IN_SECONDS="604800"
   NEXT_PUBLIC_APP_NAME="SaintekRepo — FST Digital Repository"
   ```
2. Singleton `PrismaClient` di `src/lib/prisma.ts` mencegah kebocoran koneksi saat *hot-reload* di Next.js:
   ```ts
   import { PrismaClient } from "@prisma/client";

   const globalForPrisma = globalThis as unknown as {
     prisma: PrismaClient | undefined;
   };

   export const prisma =
     globalForPrisma.prisma ?? new PrismaClient({ log: ["error", "warn"] });

   if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
   ```
3. Sinkronkan skema dan jalankan seed:
   ```bash
   npm run db:push   # Sinkronisasi prisma/schema.prisma ke MySQL
   npm run db:seed   # Mengisi Admin, User, 8 Prodi FST, dan Dokumen dari prisma/seed-data.json
   ```

---

### 4.2 Autentikasi JWT HTTP-Only Cookie & Middleware RBAC

Arsitektur autentikasi dipisah menjadi dua modul agar kompatibel dengan **Edge Runtime** Next.js:
- **`src/lib/jwt.ts`** *(Edge-safe)* — hanya menggunakan `jose` untuk `signSessionToken()` dan `verifySessionToken()` dengan algoritma `HS256` serta opsi cookie `httpOnly: true`, `sameSite: "lax"`, `secure: production`.
- **`src/lib/auth.ts`** *(Node.js server-side)* — menggunakan `bcryptjs` (`hashPassword`, `verifyPassword`), `cookies()` untuk mengelola cookie `fst_repo_session`, serta guard `requireAuth()` dan `requireAdmin()`.

**Snippet inti `src/lib/jwt.ts`:**
```ts
export const AUTH_COOKIE_NAME = "fst_repo_session";

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email, name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${getSessionDurationSeconds()}s`)
    .sign(getJwtSecretKey());
}
```

**Snippet inti `src/middleware.ts` (RBAC Proteksi Rute):**
```ts
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(pathname + search)}`, request.url));
    if (session.role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url));
  }

  if ((pathname === "/dashboard" || pathname.startsWith("/dashboard/")) && !session) {
    return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(pathname + search)}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/api/admin/:path*", "/login", "/register"],
};
```

---

### 4.3 Implementasi 9 Fitur Utama

#### Fitur 1 — Upload Dokumen PDF Lokal dengan Validasi Ketat (`src/lib/file-storage.ts`)
- Validasi 4 lapis: ukuran `> 0` dan `<= 15MB`, ekstensi `.pdf`, MIME `application/pdf`, dan **magic bytes 4 byte pertama `%PDF`**.
- Disimpan ke `storage/uploads/<uuid>.pdf` untuk menghindari tabrakan nama dan serangan injeksi nama file, serta dilengkapi `resolveSafeUploadPath()` anti *path traversal*.

```ts
export async function validatePdfFile(file: File): Promise<Buffer> {
  if (file.size <= 0 || file.size > MAX_PDF_SIZE_BYTES) {
    throw new FileValidationError("Ukuran file PDF maksimal adalah 15MB.", 413);
  }
  if (!file.name.toLowerCase().endsWith(".pdf") || file.type !== "application/pdf") {
    throw new FileValidationError("Hanya file application/pdf (.pdf) yang diperbolehkan.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
    throw new FileValidationError("File tidak valid. Header magic bytes %PDF tidak ditemukan.");
  }
  return buffer;
}
```

#### Fitur 2 — CRUD Dokumen & Validasi Kepemilikan (`src/app/api/documents/route.ts` & `[id]/route.ts`)
- `POST /api/documents`: menerima `multipart/form-data`; jika insert Prisma gagal setelah file tersimpan, file fisik langsung dihapus (`deletePdfFile`) agar tidak menjadi *orphan file*.
- `PATCH /api/documents/[id]`: mendukung JSON (ubah metadata) maupun `multipart/form-data` (ganti file PDF baru sekaligus hapus file PDF lama).
- `DELETE /api/documents/[id]`: hanya diizinkan bagi pemilik dokumen (`existing.uploadedById === auth.user.id`) atau `ADMIN`, lalu menghapus record DB dan file fisik PDF di `storage/uploads/`.

```ts
const isOwnerOrAdmin = auth.user.role === "ADMIN" || existing.uploadedById === auth.user.id;
if (!isOwnerOrAdmin) {
  return NextResponse.json({ error: "Anda tidak memiliki izin." }, { status: 403 });
}
await prisma.document.delete({ where: { id: existing.id } });
await deletePdfFile(existing.filePath);
```

#### Fitur 3 — Pencarian (`q`), Filter & Sorting (`src/app/api/documents/route.ts`)
- Parameter `q` mencari ke kolom `title`, `authors`, `keywords`, serta `year` (jika input berupa 4 digit angka).
- Mendukung filter `category`, `studyProgramId`, `year`, `mine=true`, dan sorting (`newest`, `oldest`, `popular`, `most_downloaded`, `year_desc`, `title_asc`).

```ts
if (q) {
  const orConditions: Prisma.DocumentWhereInput[] = [
    { title: { contains: q } },
    { authors: { contains: q } },
    { keywords: { contains: q } },
  ];
  if (/^\d{4}$/.test(q)) orConditions.push({ year: Number(q) });
  where.OR = orConditions;
}
```

#### Fitur 4 — Klasifikasi 5 Kategori Dokumen
- Didefinisikan sebagai enum MySQL `DocumentCategory` di `prisma/schema.prisma`: `JURNAL`, `SKRIPSI`, `PENELITIAN`, `ARTIKEL`, `LAPORAN`.
- Setiap kategori memiliki label dwibahasa ID/EN (`src/messages/id.json` & `en.json`) serta badge warna kontras khusus (`CATEGORY_BADGE_STYLES` di `src/lib/format.ts`).

#### Fitur 5 — Klasifikasi 8 Program Studi FST Dwibahasa (ID & EN)
- Disimpan di tabel `study_programs` dan diekspos lewat `GET /api/study-programs`:
  `TI` (Teknik Informatika / *Informatics Engineering*), `SI` (Sistem Informasi / *Information Systems*), `MTK` (Matematika / *Mathematics*), `FIS` (Fisika / *Physics*), `KIM` (Kimia / *Chemistry*), `BIO` (Biologi / *Biology*), `AGR` (Agribisnis / *Agribusiness*), dan `TP` (Teknik Pertambangan / *Mining Engineering*).

#### Fitur 6 — Embedded PDF Reader & Salin Sitasi APA (`src/app/api/documents/[id]/file/route.ts` & `document-detail-client.tsx`)
- Endpoint `GET /api/documents/[id]/file?mode=preview` mengirim header `Content-Type: application/pdf` dan `Content-Disposition: inline` menggunakan **Web `ReadableStream` chunk 64 KB** agar hemat RAM.
- Di halaman Detail Dokumen (layout 2 kolom dengan *Sticky Sidebar* di desktop), `<iframe>` memakai `loading="lazy"` dan kunci versi `?mode=preview&v=<updatedAt>` agar otomatis me-refresh saat PDF diganti, disertai tombol **Buka PDF Layar Penuh** di HP dan **Salin Sitasi (APA)** 1-klik.

#### Fitur 7 — Autentikasi & RBAC (`ADMIN` vs `USER`)
- Registrasi selalu menetapkan `role: Role.USER` di sisi server (mencegah *privilege escalation*).
- Middleware + guard `requireAuth()` / `requireAdmin()` memisahkan akses: Tamu (katalog, baca/unduh PDF), `USER` (+ Dashboard, Bookmark, Review, Riwayat Akses, Unggah/kelola dokumen sendiri), dan `ADMIN` (+ Panel Admin, Statistik Recharts, CRUD semua dokumen, Manajemen User).

#### Fitur 8 — Language Switcher ID/EN Tanpa Reload (`src/contexts/language-context.tsx`)
- Menggunakan kamus ringan `src/messages/id.json` dan `src/messages/en.json`.
- Preferensi bahasa disimpan di cookie `fst_repo_lang` dan dihidrasi langsung dari `src/app/layout.tsx` (tanpa flicker SSR). Tombol **ID / EN** di Navbar langsung menerjemahkan seluruh label UI sekaligus nama 8 Program Studi tanpa reload halaman.

```ts
const setLocale = useCallback((next: Locale) => {
  setLocaleState(next);
  document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = next;
}, []);
```

#### Fitur 9 — Manajemen Pengguna oleh Admin (`src/app/api/admin/users/`)
- `GET /api/admin/users`: pencarian pengguna (`name`, `email`, `nimNip`), filter `role`, pagination, serta jumlah kontribusi dokumen/bookmark/review.
- `PATCH /api/admin/users/[id]` & `DELETE /api/admin/users/[id]`: ubah role `ADMIN <-> USER` atau hapus akun (+ pembersihan file PDF milik user tersebut), dilengkapi proteksi agar Admin tidak dapat menurunkan role atau menghapus akunnya sendiri.

---

### 4.4 Implementasi 6 Fitur Bonus

#### Bonus 1 — Dashboard Statistik Recharts (`GET /api/stats` & `src/components/admin/admin-stats-charts.tsx`)
- Menggunakan `prisma.document.groupBy` dan `aggregate` untuk menghasilkan KPI ringkas (`totalDocuments`, `totalUsers`, `totalViews`, `totalDownloads`), `byCategory`, `byStudyProgram`, `byYear`, dan `topDocuments`.
- Ditampilkan menggunakan `ResponsiveContainer` (`minWidth={0}`), `BarChart` (per Kategori & per Program Studi), serta `PieChart` (proporsi kategori).

#### Bonus 2 — Download PDF Langsung (`?mode=download`)
- Mengirim header `Content-Disposition: attachment; filename="..."` dan sekaligus menaikkan `downloadCount` serta mencatat `AccessHistory(action: DOWNLOAD)` dalam satu transaksi atomik.

```ts
await prisma.$transaction([
  prisma.document.update({
    where: { id: document.id },
    data: isDownload ? { downloadCount: { increment: 1 } } : { viewCount: { increment: 1 } },
  }),
  prisma.accessHistory.create({
    data: { userId: validUserId, documentId: document.id, action },
  }),
]);
```

#### Bonus 3 — Bookmark Dokumen (`POST /api/documents/[id]/bookmark` & `GET /api/bookmarks`)
- Menggunakan `@@unique([userId, documentId])` untuk mencegah duplikasi bookmark. Endpoint `POST` bekerja secara *toggle* (tambah jika belum ada, hapus jika sudah ada) dan terhubung ke tab **Bookmark Saya** di Dashboard User.

#### Bonus 4 — Rating (1–5 Bintang) & Komentar (`GET/POST/DELETE /api/documents/[id]/reviews`)
- Validasi Zod memastikan `rating` bilangan bulat `1..5` dan komentar minimal 3 karakter.
- Menggunakan `prisma.review.upsert` pada kunci unik `userId_documentId`, sehingga setiap user memiliki 1 ulasan yang dapat diperbarui kapan saja; rata-rata rating (`averageRating`) dihitung otomatis dengan `prisma.review.aggregate`.

#### Bonus 5 — Pagination (`page`, `limit`, `total`, `totalPages`)
- Diterapkan di API (`skip: (page - 1) * limit`, `take: limit`, `totalPages: Math.max(1, Math.ceil(total / limit))`) dan UI Katalog Beranda (9 item/halaman) serta Tabel Manajemen Dokumen & User di Panel Admin (10 item/halaman + debounce pencarian 300ms).

#### Bonus 6 — Riwayat Akses (`GET/DELETE /api/history`)
- Setiap aktivitas `VIEW` (pratinjau PDF) dan `DOWNLOAD` (unduh PDF) dari user yang login tercatat otomatis di tabel `access_histories` dan dapat dilihat di Dashboard User (dilengkapi filter `VIEW` / `DOWNLOAD` dan tombol *Bersihkan Riwayat*).

---

### 4.5 Optimasi Keamanan, Efisiensi RAM & Performa (Nilai Plus Modul)

Bagian ini dapat ditambahkan sebagai sub-bab keunggulan arsitektur di modul tutorial:

1. **Streaming PDF Hemat RAM (`openPdfReadStream` di `src/lib/file-storage.ts`):**
   - Alih-alih membaca seluruh file PDF ke memori (`fs.readFile`), server membuka `fs.createReadStream(..., { highWaterMark: 64 * 1024 })` dan mengonversinya ke Web `ReadableStream` (`Readable.toWeb`). Pemakaian RAM untuk mengirim PDF hingga 15 MB turun dari ~30 MB menjadi **< 1 MB per request**.
   - Mendukung `process.env.UPLOAD_DIR` (fallback `storage/uploads`) sehingga portabel antara XAMPP lokal dan Persistent Volume cloud (Railway/Docker).
2. **HTTP Security Headers (`next.config.ts`):**
   - Menetapkan `X-Frame-Options: SAMEORIGIN` (anti *clickjacking* lintas domain tanpa memblokir `<iframe>` PDF internal), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan `poweredByHeader: false`.
3. **Rate Limiting Anti Brute-Force (`src/lib/rate-limit.ts`):**
   - Membatasi `POST /api/auth/login` (maks. 10x/menit/IP) dan `POST /api/auth/register` (maks. 5x/menit/IP) dengan status `429 Too Many Requests` + header `Retry-After` serta *auto-pruning* agar tidak terjadi *memory leak*.
4. **SSR Initial Catalog & HTTP Caching:**
   - `src/app/page.tsx` merender 9 dokumen halaman pertama langsung via SSR (0ms tanpa kedip skeleton).
   - `GET /api/study-programs` memakai `Cache-Control: public, max-age=300, stale-while-revalidate=600` dan `GET /api/stats` memakai `Cache-Control: public, max-age=15, stale-while-revalidate=30`.
5. **Code-Splitting Recharts (`next/dynamic`):**
   - Grafik Recharts di `AdminPanelClient` dimuat dinamis (`ssr: false`), memangkas First Load JS `/admin` sebesar **51%** (dari 277 kB menjadi **136 kB**).

---

## 5. Daftar Ringkas API Endpoint

| Method & Endpoint | Akses | Fungsi |
|---|---|---|
| `POST /api/auth/register` | Publik | Registrasi user baru (role default `USER`) + set JWT cookie |
| `POST /api/auth/login` | Publik | Verifikasi kredensial (`bcryptjs`) + set JWT cookie |
| `POST /api/auth/logout` | Publik | Menghapus cookie sesi JWT |
| `GET /api/auth/me` | Auth | Mengambil profil pengguna yang sedang login |
| `GET /api/study-programs` | Publik | Daftar 8 Program Studi FST (ID & EN) + jumlah dokumen |
| `GET /api/documents` | Publik | Daftar dokumen (search `q`, filter, sort, pagination) |
| `POST /api/documents` | Auth | Unggah dokumen PDF (`multipart/form-data`, validasi `%PDF` ≤ 15MB) |
| `GET /api/documents/[id]` | Publik | Detail dokumen, ulasan, rata-rata rating, status bookmark |
| `PATCH /api/documents/[id]` | Owner/Admin | Perbarui metadata dan/atau ganti file PDF |
| `DELETE /api/documents/[id]` | Owner/Admin | Hapus dokumen dari DB sekaligus file fisik di `storage/uploads/` |
| `GET /api/documents/[id]/file` | Publik | Stream PDF (`?mode=preview` / `?mode=download`) + catat `AccessHistory` |
| `GET/POST/DELETE /api/documents/[id]/bookmark` | Auth | Cek, toggle, atau hapus bookmark dokumen |
| `GET/POST/DELETE /api/documents/[id]/reviews` | Publik / Auth | Lihat, kirim/update (upsert 1–5), atau hapus ulasan |
| `GET /api/bookmarks` | Auth | Daftar seluruh bookmark milik user aktif |
| `GET/DELETE /api/history` | Auth | Daftar riwayat akses (`VIEW`/`DOWNLOAD`) & bersihkan riwayat |
| `GET /api/stats` | Publik | Statistik agregasi KPI, per kategori, per prodi, & top 5 dokumen |
| `GET /api/admin/users` | Admin | Daftar seluruh user dengan search, filter role, & pagination |
| `PATCH/DELETE /api/admin/users/[id]` | Admin | Ubah role/profil atau hapus user (anti hapus/turunkan role sendiri) |

---

## 6. Panduan Menjalankan Proyek dari Nol, Export/Import SQL & Seeding PDF Asli

### 6.1 Menjalankan Proyek dari Nol
```bash
# 1. Masuk ke folder proyek & install dependensi
npm install

# 2. Salin environment variable (sesuaikan kredensial MySQL)
cp .env.example .env

# 3. Pastikan layanan MySQL (XAMPP / Laragon / Docker) sudah aktif, lalu sinkronkan DB
npm run db:generate
npm run db:push
npm run db:seed

# 4. Jalankan server development
npm run dev
# Akses di http://localhost:3000
```

> **Catatan khusus XAMPP macOS (MariaDB 10.4):** Jika saat `npm run db:push` muncul error `Column count of mysql.proc is wrong`, jalankan sekali saja:
> ```bash
> sudo /Applications/XAMPP/xamppfiles/bin/mysql_upgrade -u root
> ```

### 6.2 Export Database ke `database/fst_repository.sql` (`mysqldump`)

Pastikan folder `database/` sudah dibuat (`mkdir -p database`), lalu jalankan sesuai lingkungan Anda:

- **macOS (XAMPP):**
  ```bash
  mkdir -p database
  /Applications/XAMPP/xamppfiles/bin/mysqldump -u root --routines --triggers fst_repository > database/fst_repository.sql
  ```
- **Windows (XAMPP / Laragon — Command Prompt / PowerShell):**
  ```powershell
  mkdir database
  # XAMPP:
  C:\xampp\mysql\bin\mysqldump.exe -u root fst_repository > database\fst_repository.sql
  # Laragon (sesuaikan folder versi MySQL):
  C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysqldump.exe -u root fst_repository > database\fst_repository.sql
  ```
- **MySQL CLI standar (Linux / macOS Homebrew):**
  ```bash
  mkdir -p database
  mysqldump -u root -p fst_repository > database/fst_repository.sql
  ```

### 6.3 Import Database `database/fst_repository.sql` di Komputer Lain / Dosen

- **Via Terminal (XAMPP / Laragon / MySQL CLI):**
  ```bash
  # Buat database kosong terlebih dahulu
  mysql -u root -e "CREATE DATABASE IF NOT EXISTS fst_repository CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
  # Import file SQL
  mysql -u root fst_repository < database/fst_repository.sql
  ```
- **Via phpMyAdmin (XAMPP / Laragon):**
  1. Buka `http://localhost/phpmyadmin`.
  2. Klik **New**, buat database bernama `fst_repository` (`utf8mb4_unicode_ci`).
  3. Pilih database `fst_repository` → buka tab **Import** → pilih file `database/fst_repository.sql` → klik **Import / Go**.
  4. Jangan lupa sertakan folder `storage/uploads/` berisi file PDF agar seluruh dokumen di database langsung bisa di-preview dan diunduh.

### 6.4 Ringkasan 19 Data PDF Sampel Asli (`prisma/seed-data.json`)

Aplikasi final sudah terintegrasi dengan **19 dokumen PDF sampel asli** (`doc-fst-01` s.d. `doc-fst-19`) yang tersimpan di `prisma/sample-pdfs/` dan otomatis disalin ke `storage/uploads/` saat `npm run db:seed`:
- **Distribusi 8 Program Studi FST:** `TI` (3), `KIM` (3), `AGR` (3), `SI` (2), `MTK` (2), `FIS` (2), `BIO` (2), `TP` (2) — **Total: 19 dokumen**.
- **Distribusi 5 Kategori:** `SKRIPSI` (8), `JURNAL` (6), `ARTIKEL` (3), `PENELITIAN` (1), `LAPORAN` (1) — **Total: 19 dokumen**.
- File dump database siap impor juga sudah tersedia di `database/fst_repository.sql` (**36 KB**).

Untuk menambah dokumen sampel baru tanpa mengubah kode `prisma/seed.ts`:
1. Letakkan file PDF asli ke folder `prisma/sample-pdfs/`.
2. Tambahkan objek dokumen baru pada array `"documents"` di `prisma/seed-data.json` dengan mengisi `"sourceFile": "prisma/sample-pdfs/nama-file.pdf"`.
3. Jalankan `npm run db:seed`. Skrip `prisma/seed.ts` otomatis memvalidasi header `%PDF`, menyalin PDF asli ke `UPLOAD_DIR` / `storage/uploads/`, menghitung `fileSize` aktual, dan menyimpannya ke MySQL secara idempoten.

### 6.5 Daftar Akun Demo (Hasil Seed)

| Peran | Email | Kata Sandi | Hak Akses |
|---|---|---|---|
| **Administrator** | `admin@fst.ac.id` | `AdminFST123!` | Katalog, PDF Reader, Dashboard, **Panel Admin (Statistik Recharts, CRUD Semua Dokumen, Manajemen User)** |
| **Mahasiswa / User** | `mahasiswa@fst.ac.id` | `UserFST123!` | Katalog, PDF Reader, Bookmark, Rating/Ulasan, **Dashboard User (Bookmark, Riwayat Akses, Unggah Dokumen Saya)** |

### 6.6 Catatan Deploy QA (Opsional — Railway / Docker)
Proyek ini juga sudah dilengkapi `Dockerfile` dan `docker-entrypoint.sh` untuk kebutuhan QA online (mis. Railway + MySQL service + Persistent Volume `/data/uploads` dengan env `UPLOAD_DIR=/data/uploads`), tanpa mengubah alur setup lokal XAMPP/Laragon untuk pengumpulan tugas dosen.
