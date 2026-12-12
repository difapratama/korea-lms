# Kontrak API

[Kembali ke README](../README.md) · [Arsitektur](architecture.md)

Ringkasan ini berasal dari controller, DTO, dan service. Jika mengikuti contoh `.env` (`PORT=3005`), base URL lokal adalah `http://localhost:3005/api/v1` dan Swagger tersedia di `http://localhost:3005/docs` pada non-production. Tanpa `PORT`, API mendengarkan di port `3001`.

## Konvensi

- Body JSON; token dikirim melalui `Authorization: Bearer <accessToken>`.
- Parameter ID domain divalidasi dengan `ParseUUIDPipe`.
- Validasi global: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Field body di luar DTO ditolak.
- Response langsung berupa object/array dari controller/service; tidak ada wrapper `{ data: ... }` global.
- POST umumnya memakai status default Nest 201. Login, refresh, logout secara eksplisit 200. GET/PATCH/DELETE memakai 200 pada alur berhasil yang ada.
- Error umum: 400 validasi/aturan penghapusan, 401 auth, 403 role/premium, 404 resource tidak ditemukan, 409 email/slug duplikat.

## Health

| Method | Path | Akses | Response |
| --- | --- | --- | --- |
| GET | `/health` | Publik | `{ "status": "ok", "application": "Korea LMS API" }` |
| GET | `/health/database` | Publik | Menjalankan `SELECT 1`; sukses `{ "status": "connected", "database": "postgresql" }` |

## Auth

| Method | Path | Akses | Body |
| --- | --- | --- | --- |
| POST | `/auth/register` | Publik | `name`, `email`, `password` |
| POST | `/auth/login` | Publik | `email`, `password` |
| POST | `/auth/refresh` | Refresh token | `refreshToken` |
| POST | `/auth/logout` | Refresh token | `refreshToken` |
| GET | `/auth/me` | Access token | — |

Validasi register: name string 2–100 karakter; email valid; password string 8–128 karakter. Login memvalidasi email dan tipe string password. Refresh/logout membutuhkan string `refreshToken` minimal 20 karakter, kemudian memverifikasi bentuk dan session dalam service.

Contoh register:

```json
{
  "name": "Siswa Contoh",
  "email": "siswa@example.com",
  "password": "contoh-password-lokal"
}
```

Contoh login (juga ditampilkan sebagai contoh request body di Swagger melalui metadata `LoginDto`):

```json
{
  "email": "siswa@example.com",
  "password": "contoh-password-lokal"
}
```

Di `/docs`, buka `POST /api/v1/auth/login`, klik **Try it out**, lalu ganti nilai contoh dengan kredensial akun yang sudah terdaftar sebelum klik **Execute**.

Semua endpoint auth yang menerima body (register, login, refresh, logout) memiliki contoh JSON di Swagger. Register memakai contoh nama, email, dan password di atas. Refresh dan logout memakai `RefreshDto` yang sama:

```json
{
  "refreshToken": "00000000-0000-4000-8000-000000000000.ganti-dengan-secret-refresh-token"
}
```

Ganti seluruh nilai contoh `refreshToken` dengan token terbaru dari response register, login, atau refresh. Setelah refresh berhasil, gunakan token baru untuk request berikutnya, termasuk logout. Untuk `GET /auth/me`, klik **Authorize** dan masukkan `accessToken`; endpoint ini tidak menerima body.

Register/login mengembalikan:

```json
{
  "message": "Login berhasil",
  "user": {
    "id": "<uuid>",
    "name": "Siswa Contoh",
    "email": "siswa@example.com",
    "role": "STUDENT"
  },
  "accessToken": "<jwt>",
  "refreshToken": "<session-uuid>.<secret>",
  "tokenType": "Bearer",
  "expiresIn": 900
}
```

Message register adalah `Registrasi berhasil`. Refresh hanya mengembalikan empat field token, tanpa `message` atau `user`. Client perlu mengganti refresh token tersimpan dengan token baru setiap refresh berhasil, dan menghindari refresh paralel memakai token yang sama. Logout mengembalikan `{ "message": "Logout berhasil" }`; pengulangan logout terhadap session tercabut menghasilkan 401.

`GET /auth/me` mengembalikan `id`, `name`, `email`, `role`, `createdAt`; password hash tidak disertakan. Belum ada cookie auth atau endpoint membuat/mempromosikan admin.

## Materi publik

| Method | Path | Response |
| --- | --- | --- |
| GET | `/courses` | Array course `PUBLISHED`, terbaru dahulu; field `id`, `title`, `slug`, `description`, `thumbnail` |
| GET | `/courses/:id` | Object dengan field course publik yang sama; 404 bila tidak terbit/tidak ada |
| GET | `/courses/:courseId/modules` | Array module `id`, `title`, `position`, `lessons`; lesson hanya `id`, `title`, `type`, `position`, `isFree` |
| GET | `/lessons/:lessonId` | `id`, `title`, `type`, `content`, `mediaUrl`, `isFree` |

Katalog dan kurikulum hanya menampilkan course `PUBLISHED` dan tidak memerlukan token. Detail lesson memakai autentikasi opsional: jika token dikirim, token harus valid (jika tidak, 401). Lesson gratis pada course terbit bisa dibuka tanpa token. Lesson premium memerlukan token valid dan entitlement aktif (`startsAt <= sekarang < expiresAt`); tanpa akses tersebut, API mengembalikan 403. Route detail menggunakan UUID. Belum ada pagination atau filter pencarian.

## Progres belajar

Semua endpoint progres membutuhkan access token yang valid. Tidak ada body untuk keempat request berikut.

| Method | Path | Perilaku dan response |
| --- | --- | --- |
| POST | `/lessons/:id/visit` | Mencatat waktu buka terakhir; mengembalikan `message`, `lessonId`, `isCompleted`, `lastViewedAt`. |
| PATCH | `/lessons/:id/complete` | Menandai lesson selesai dan memperbarui waktu buka terakhir; mengembalikan `message`, `lessonId`, `isCompleted`, `completedAt`. |
| GET | `/courses/:id/progress` | Ringkasan untuk course terbit: `courseId`, `courseTitle`, `freeProgress`, `overallProgress`. |
| GET | `/me/learning/resume` | Lesson terakhir yang dibuka dari course terbit: `courseId`, `courseTitle`, `lessonId`, `lessonTitle`, `isCompleted`, `lastViewedAt`, `isLocked`. Mengembalikan `null` jika belum ada aktivitas yang sesuai. |

Pencatatan kunjungan dan penyelesaian mengikuti aturan akses detail lesson. `freeProgress` hanya menghitung lesson gratis, sementara `overallProgress` mencakup seluruh lesson, termasuk premium. Masing-masing berisi `totalLessons`, `completedLessons`, dan `percentage` (dibulatkan, atau `0` bila tidak ada lesson). `isLocked` bernilai `true` jika lesson terakhir premium dan entitlement saat ini tidak aktif.

## Admin

Semua endpoint berikut memakai `JwtAuthGuard` dan `AdminGuard`. Selain access token valid, user harus memiliki role `ADMIN` di database.

### Course

| Method | Path | Perilaku |
| --- | --- | --- |
| GET | `/admin/courses` | Semua status; response menyertakan `_count.modules`; urutan createdAt descending |
| GET | `/admin/courses/:id` | Detail termasuk module diurutkan berdasarkan position |
| POST | `/admin/courses` | Membuat course; default status `DRAFT` |
| PATCH | `/admin/courses/:id` | Update sebagian field DTO |
| DELETE | `/admin/courses/:id` | Arsipkan; `{ "message": "Course berhasil diarsipkan" }` |

Payload create:

| Field | Wajib | Validasi |
| --- | --- | --- |
| `title` | Ya | String 3–150 karakter |
| `slug` | Ya | Maksimal 160; huruf kecil/angka dipisah `-`, contoh `bahasa-korea-dasar` |
| `description` | Tidak | String |
| `thumbnail` | Tidak | URL dengan TLD |
| `status` | Tidak | `DRAFT`, `PUBLISHED`, `ARCHIVED` |

PATCH memakai field sama, semuanya opsional. Slug harus unik; duplikat menghasilkan 409. Response create/update adalah record course Prisma.

### Module

| Method | Path | Perilaku |
| --- | --- | --- |
| POST | `/admin/courses/:courseId/modules` | Buat module dalam course |
| GET | `/admin/courses/:courseId/modules` | Array module termasuk lessons |
| PATCH | `/admin/modules/:moduleId` | Update title/position |
| DELETE | `/admin/modules/:moduleId` | Hapus jika tidak ada lesson; jika masih berisi lesson: 400 |

Create membutuhkan `title` string 3–150 karakter dan `position` integer ≥ 0. PATCH memakai keduanya secara opsional. Tidak ada field pemindahan course pada DTO. DELETE sukses mengembalikan `{ "message": "Module berhasil dihapus" }`.

### Lesson

| Method | Path | Perilaku |
| --- | --- | --- |
| POST | `/admin/modules/:moduleId/lessons` | Buat lesson dalam module |
| GET | `/admin/modules/:moduleId/lessons` | Array lesson lengkap |
| GET | `/admin/lessons/:lessonId` | Detail lengkap |
| PATCH | `/admin/lessons/:lessonId` | Update field DTO |
| DELETE | `/admin/lessons/:lessonId` | Hapus jika tidak ada progress; jika sudah ada progress: 400 |

Payload create:

| Field | Wajib | Validasi |
| --- | --- | --- |
| `title` | Ya | String 3–150 karakter |
| `type` | Ya | `TEXT`, `VIDEO`, `AUDIO`, `QUIZ` |
| `position` | Ya | Integer ≥ 0 |
| `isFree` | Ya | Boolean |
| `content` | Tidak | String; belum ada format konten terstruktur yang ditetapkan |
| `mediaUrl` | Tidak | URL dengan protokol; TLD tidak diwajibkan |

PATCH menggunakan field sama secara opsional; belum ada field pindah module. Tidak ada validasi khusus bahwa tipe VIDEO harus memiliki mediaUrl, maupun engine khusus untuk QUIZ. DELETE sukses mengembalikan `{ "message": "Lesson berhasil dihapus" }`.

## Bank soal Listening

`audioUrl` adalah URL HTTP(S) ke berkas audio yang sudah di-host dan bisa diakses perangkat siswa. API menyimpan URL; tidak menerima upload MP3 atau mencari berkas pada komputer admin.

### Admin

Di dashboard admin, buka **Bank Soal Listening** untuk membuat draft, pratinjau audio, menerbitkan, atau mengarsipkan soal. Untuk mencoba endpoint langsung di Swagger, pilih **Authorize** dengan access token akun `ADMIN`, lalu buka bagian **Admin Listening**.

| Method | Path | Perilaku |
| --- | --- | --- |
| GET | `/admin/listening/questions` | Daftar soal semua status dengan kunci, transkrip, dan pembahasan |
| GET | `/admin/listening/questions/:id` | Detail lengkap satu soal |
| POST | `/admin/listening/questions` | Buat soal sebagai `DRAFT` |
| PUT | `/admin/listening/questions/:id` | Ganti isi soal dan set `status` ke `DRAFT` atau `PUBLISHED`; soal arsip tidak dapat diubah |
| DELETE | `/admin/listening/questions/:id` | Ubah status menjadi `ARCHIVED` |

Contoh body untuk membuat soal:

```json
{
  "prompt": "Apa yang diminta oleh pembicara?",
  "audioUrl": "https://media.example.com/listening/soal-01.mp3",
  "durationSeconds": 60,
  "options": ["Membuka pintu", "Menutup pintu", "Membuka jendela", "Menutup jendela"],
  "correctIndex": 1,
  "transcript": "문을 닫아 주세요.",
  "explanation": "닫아 주세요 berarti ‘tolong tutup’."
}
```

`options` harus berisi tepat empat pilihan teks berbeda. Indeks dimulai dari 0: A=0, B=1, C=2, D=3. `transcript` opsional. Untuk menerbitkan, gunakan `id` dari hasil `POST`, lalu kirim ulang body tersebut ke `PUT` dengan tambahan `"status": "PUBLISHED"`. Setiap `PUT` menaikkan `revision`.

`durationSeconds` opsional dan menerima bilangan bulat 1–3600. Nilai `null` berarti tanpa batas waktu. Jika tidak dikirim saat membuat soal, soal tidak memiliki batas waktu; jika tidak dikirim saat mengedit, batas sebelumnya dipertahankan.

### Siswa

| Method | Path | Perilaku |
| --- | --- | --- |
| GET | `/listening/questions` | Daftar soal `PUBLISHED`: `id`, `prompt`, `audioUrl`, `durationSeconds`, `options`, `revision` |
| POST | `/listening/questions/:id/answer` | Nilai jawaban: mengembalikan `questionId`, `optionIndex`, `isCorrect`, `correctIndex`, `transcript`, dan `explanation` |

Kedua endpoint dapat digunakan tanpa login. Kirim body seperti `{"optionIndex": 1, "revision": 1}` dengan `revision` dari daftar soal. Jika soal berubah sejak dimuat, jawaban mendapat 409 dan siswa perlu memuat ulang. Soal draft, arsip, atau tidak dikenal mendapat 404 saat dijawab. Endpoint latihan ini mengoreksi jawaban tanpa menyimpan riwayat. Daftar admin maupun publik menerima `offset` (default `0`) dan `limit` (default `20`, maksimum `100`), dengan urutan soal terbaru.

Aplikasi mobile menjalankan hitung mundur untuk soal dengan `durationSeconds`. Endpoint penilaian tidak menyimpan waktu mulai atau memverifikasi batas waktu.

## Contoh pemeriksaan lokal

```bash
curl http://localhost:3005/api/v1/health
curl http://localhost:3005/api/v1/courses
curl http://localhost:3005/api/v1/auth/me \
  -H 'Authorization: Bearer <accessToken>'
```

Lihat [panduan development](development.md) untuk konfigurasi URL API pada admin dan mobile.
