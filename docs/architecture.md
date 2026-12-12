# Arsitektur dan domain

[Kembali ke README](../README.md) · [Kontrak API](api.md) · [Development](development.md)

## Tujuan dan hubungan aplikasi

Korea LMS ditujukan untuk pembelajaran persiapan EPS-TOPIK. Backend menjadi pusat autentikasi, data course, dan materi belajar. Admin ditujukan untuk pengelola konten, mobile untuk siswa.

```text
Admin Next.js → Route Handlers ─┐
                               ├─ HTTP JSON /api/v1 → NestJS → Prisma → PostgreSQL
Mobile Expo ───────────────────┘
```

Browser admin mengakses Route Handlers Next.js; aplikasi mobile memanggil API NestJS langsung.

## Struktur repository

```text
korea-lms/
├── apps/
│   ├── admin/
│   │   ├── app/                 # dashboard, login, Route Handlers, global CSS
│   │   ├── src/lib/             # client untuk proxy admin
│   │   └── public/              # aset starter
│   ├── api/
│   │   ├── prisma/              # schema dan migration
│   │   ├── prisma7.config.ts    # konfigurasi CLI Prisma
│   │   ├── src/
│   │   │   ├── main.ts          # bootstrap, prefix, CORS, validation, Swagger
│   │   │   ├── app.module.ts    # komposisi modul
│   │   │   ├── app.controller.ts # health dan database health
│   │   │   ├── infrastructure/prisma/
│   │   │   ├── generated/prisma/ # hasil generate; bukan source manual
│   │   │   └── modules/
│   │   │       ├── auth/        # token, profil, guard, DTO
│   │   │       ├── courses/     # course publik dan admin
│   │   │       ├── learning/    # module dan lesson publik/admin
│   │   │       └── progress/    # aktivitas, penyelesaian, dan ringkasan progres
│   │   └── test/               # tes e2e bawaan
│   └── mobile/
│       ├── app.json            # konfigurasi Expo dan plugin
│       ├── assets/
│       └── src/
│           ├── app/            # katalog, auth, profil, course, dan lesson
│           ├── components/    # tab, themed UI, animasi, varian web
│           ├── constants/     # theme
│           ├── hooks/         # color scheme dan theme
│           ├── contexts/      # sesi pengguna
│           └── services/      # autentikasi dan client API
├── infra/docker-compose.yml
├── packages/                  # kosong
└── docs/
```

`pnpm-workspace.yaml` memasukkan `apps/*` dan `packages/*`. Root belum memiliki orchestrator build/test. Admin juga memiliki lockfile dan workspace file lokal; gunakan instalasi dari root untuk pekerjaan monorepo dan evaluasi file lokal tersebut sebelum mengubah strategi workspace.

## Backend

- `ConfigModule` bersifat global dan membaca environment; `PrismaModule` menyediakan `PrismaService` global.
- `PrismaService` menggunakan `@prisma/adapter-pg` dan `DATABASE_URL`, lalu disconnect saat module dihancurkan.
- Alur request: controller → guard bila diperlukan → validasi DTO → service → Prisma. Nest menjalankan guard sebelum pipe validasi.
- DTO memakai `class-validator` dan `class-transformer`. Update menggunakan `PartialType`.
- Response belum memiliki envelope global atau pagination standar.
- Prefix `api/v1` berlaku untuk controller; Swagger dipasang terpisah di `/docs` pada non-production.
- Manifest, TypeScript, dan generator Prisma saat ini dikonfigurasi CommonJS. Jangan menyimpulkan format modul hanya dari teks template panduan framework.

## Model data

Sumber kebenaran: [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma).

| Model / tabel | Isi utama | Relasi dan batasan |
| --- | --- | --- |
| `User` / `users` | nama, email, passwordHash, role | Email unik; role `STUDENT` atau `ADMIN`; memiliki progres, refresh session, dan entitlement |
| `Course` / `courses` | title, slug, description, thumbnail, status | Slug unik; memiliki banyak module |
| `CourseModule` / `course_modules` | title, position, courseId | Milik satu course; memiliki banyak lesson; index courseId + position |
| `Lesson` / `lessons` | title, type, content, mediaUrl, position, isFree | Milik module; index moduleId + position |
| `LessonProgress` / `lesson_progress` | userId, lessonId, isCompleted, completedAt, lastViewedAt | Pasangan userId + lessonId unik; indeks userId + lastViewedAt |
| `RefreshSession` / `refresh_sessions` | tokenHash, userId, expiresAt, revokedAt | Banyak session per user; token mentah tidak disimpan |
| `UserEntitlement` / `user_entitlements` | userId, startsAt, expiresAt | Hak akses premium per pengguna; berlaku ketika `startsAt <= sekarang < expiresAt` |

Semua primary key memakai UUID. Status course: `DRAFT`, `PUBLISHED`, `ARCHIVED`. Jenis lesson: `TEXT`, `VIDEO`, `AUDIO`, `QUIZ`. Keberadaan enum `QUIZ` belum berarti ada penyimpanan soal, jawaban, atau penilaian.

Relasi database menghapus lesson secara cascade jika module dihapus, progres jika user/lesson dihapus, serta refresh session dan entitlement jika user dihapus. Service admin menolak penghapusan module yang masih berisi lesson dan lesson yang sudah memiliki progres. Relasi course → module tidak mendefinisikan cascade eksplisit.

Migration yang tersedia:
- `20261113073555_init_lms`: struktur LMS awal.
- `20261113085035_add_refresh_sessions`: penyimpanan refresh session.
- `20261116143932_add_user_entitlements`: penyimpanan hak akses premium.
- `20261116152224_add_last_viewed_at`: waktu terakhir lesson dibuka dan indeks untuk pencarian aktivitas terbaru.
- `20261211000000_add_listening_questions`: penyimpanan soal Listening.
- `20261213000000_add_listening_question_duration`: batas waktu menjawab opsional dalam detik; soal lama tetap tanpa batas waktu.

## Aturan bisnis yang sudah tertulis

1. Registrasi selalu menghasilkan `STUDENT`; request tidak dapat memilih role.
2. Password di-hash menggunakan Argon2. Email dinormalisasi ke lowercase dan di-trim oleh service.
3. Access token JWT HS256 berlaku 15 menit. Refresh token berupa `sessionId.secret`, dengan secret acak dan hash SHA-256 dalam database.
4. Refresh merotasi secret pada session yang sama dan memperpanjang masa berlaku menjadi tujuh hari. Conditional update menolak penggunaan ulang token lama, termasuk request bersamaan.
5. Logout mencabut refresh session terkait. Access token tidak memiliki blacklist dan masih dapat diverifikasi sampai kedaluwarsa.
6. Guard admin mengecek role terbaru dari database, bukan hanya klaim JWT.
7. Course publik hanya `PUBLISHED`. Hapus course adalah perubahan status menjadi `ARCHIVED`.
8. Kurikulum publik memuat metadata module/lesson, termasuk lesson non-gratis, tetapi tidak memuat `content` atau `mediaUrl`.
9. Detail lesson hanya tersedia dalam course `PUBLISHED`. Lesson gratis dapat dibuka tanpa token. Lesson premium memerlukan access token valid dan entitlement aktif. Entitlement berlaku per pengguna, tanpa pengikatan ke course tertentu.
10. Urutan materi menggunakan `position` ascending. Beberapa query admin memakai `createdAt` sebagai urutan sekunder; posisi belum diwajibkan unik.
11. Progres dicatat per pengguna dan lesson. Kunjungan dan penyelesaian hanya dicatat jika pengguna dapat membuka lesson. Ringkasan course menampilkan progres materi gratis dan keseluruhan secara terpisah.

## Frontend

### Admin

Dashboard di `app/(dashboard)/` berbagi sidebar dan pemeriksaan sesi. Setiap menu punya halaman sendiri: **Ringkasan** (`/`), **Kursus** (`/kursus`), **Materi** (`/materi`), dan **Bank Soal Listening** (`/listening`). Tombol **Kelola Materi** pada daftar kursus membuka halaman Materi dengan kursus terkait sudah dipilih. Halaman `app/login/page.tsx` menggunakan Route Handler sesi yang menyimpan access dan refresh token dalam cookie HttpOnly setelah memeriksa role `ADMIN`. Client di `src/lib/admin-api.ts` memanggil proxy `app/api/backend/[...path]/route.ts`, yang memakai `API_BASE_URL` untuk meneruskan request dan mencoba refresh ketika sesi perlu diperbarui. Alias `@/*` menunjuk root aplikasi.

Tampilan dashboard mengadaptasi pola [shadcn/ui `dashboard-01`](https://ui.shadcn.com/blocks#dashboard-01) dengan Tailwind CSS yang sudah ada. Ringkasan menghitung kursus berdasarkan status dari `GET /admin/courses`; pencarian judul/slug dan filter status berjalan di browser.

Pada halaman `/login`, pilihan **Daftar Siswa** mengirim nama, email, dan password ke `POST /api/session/register`. Route Handler meneruskan registrasi ke `POST /auth/register`, lalu mencoba mencabut sesi yang dibuat saat registrasi. Respons web tidak mengirim token atau cookie; siswa masuk menggunakan akun tersebut di aplikasi mobile.

### Mobile

Saat pertama dibuka, aplikasi menampilkan intro, pengenalan, pilihan bahasa Indonesia atau Inggris, nama panggilan, dan penilaian mandiri level awal. Tidak perlu akun untuk menyelesaikan onboarding. Preferensi disimpan di perangkat (SecureStore pada Android/iOS dan local storage pada web). Bahasa pilihan dipakai untuk onboarding, sapaan, dan rekomendasi awal di beranda; pilihan level belum mengubah katalog atau urutan course.

Expo Router menangani dashboard (`/`), login, registrasi, profil, detail course, dan detail lesson. Dashboard menampilkan sapaan, level awal, dan daftar course terbit. Kartu utama membuka course terbaru jika belum ada aktivitas, atau memuat lesson terakhir ketika layar kembali fokus. Jika API menandai lesson premium itu terkunci, kartu menampilkan statusnya tanpa tombol untuk membuka materi. Sesi dikelola oleh `src/contexts/AuthContext.tsx`; token disimpan lewat Expo SecureStore. Client di `src/services/` memakai `EXPO_PUBLIC_API_URL`. Siswa yang login dapat menandai lesson selesai dan melihat ringkasan progres course.

Navigasi bawah di `src/app/(tabs)/` berisi **Home**, **Study**, **Mistakes**, **TextBoox**, dan **Profile**. Study menampilkan menu **Textbook**, **Mistakes**, **Reading**, **Listening**, **Vocabulary**, dan **Mock test**, diikuti katalog course terbit. Textbook dan Mistakes membuka tab terkait. Listening membuka latihan satu soal per layar: siswa dapat memutar ulang audio dengan `expo-audio`, memilih jawaban, lalu melihat hasil, transkrip jika tersedia, dan pembahasan dari API. Latihan dapat dibuka tanpa login. Reading, Vocabulary, dan Mock test masih membuka layar informasi. Login, registrasi, dan detail materi tetap dibuka melalui stack utama.

Untuk soal Listening berdurasi, waktu mendengarkan dan menjawab dihitung sejak siswa menekan **Mulai soal**. Jika waktu habis sebelum jawaban dikirim, siswa dapat lanjut ke soal berikutnya. Hitung mundur berlaku di aplikasi mobile.

Di **Profile → Tampilan**, siswa dapat memilih **Sistem**, **Terang**, atau **Gelap** tanpa login. Pilihan disimpan di perangkat, terpisah dari sesi pengguna. Tema berlaku pada onboarding, navigasi, dan layar belajar.

Header Home menampilkan avatar bawaan dan sapaan berdasarkan nama panggilan dari onboarding. Tombol **Membership** membuka layar informasi; pendaftaran dan pembayaran membership belum tersedia.

Alias `@/*` menunjuk `src/*`, `@/assets/*` menunjuk `assets/*`. Konfigurasi Expo mengaktifkan typed routes dan React Compiler; output web `server`. Belum ada direktori native `ios/`/`android/` atau konfigurasi EAS.

## Batas implementasi

| Area | Status |
| --- | --- |
| Register/login/refresh/logout/me | Source backend tersedia |
| Admin CRUD course/module/lesson | Tersedia di backend dan dashboard admin |
| Katalog dan kurikulum publik, lesson gratis | Source backend tersedia |
| Progres belajar | API kunjungan, penyelesaian, ringkasan course, dan lesson terakhir; mobile mencatat aktivitas dan menampilkan ringkasan course |
| Akses premium | Backend memeriksa entitlement aktif; belum ada pengelolaan entitlement lewat aplikasi |
| Quiz, ujian, scoring EPS-TOPIK | Belum ada engine/model khusus |
| Bank soal Listening | Dashboard admin menampilkan daftar responsif dengan nomor soal, status, kunci jawaban, durasi, dan paginasi. Admin dapat mengatur batas waktu opsional saat membuat atau mengedit soal. Mobile menampilkan soal terbit dan hasil penilaian API; riwayat Mistakes belum terhubung |
| Payment, enrollment, subscription | Belum ada |
| Upload/storage media | Belum ada; lesson menyimpan URL |
| Shared SDK/types di `packages` | Belum ada |
| Seed admin, deployment pipeline, telemetry Observe | Belum dikonfigurasi dalam source yang diperiksa |

Tabel ini adalah catatan kondisi source, bukan roadmap yang sudah disetujui. Keputusan produk berikutnya perlu mengikuti permintaan pemilik proyek.
