# Korea LMS

Monorepo Learning Management System untuk persiapan **EPS-TOPIK**, dengan backend API, aplikasi web admin, dan aplikasi mobile siswa.

## Status proyek

| Bagian | Teknologi | Kondisi saat ini |
| --- | --- | --- |
| `apps/api` | NestJS 12, Prisma 7, PostgreSQL 17 | Auth, health, katalog, pengelolaan materi, progres belajar, dan validasi akses premium |
| `apps/admin` | Next.js 16.4.6, React 19.3, Tailwind CSS 4 | Login admin dan dashboard terhubung ke API untuk mengelola course, module, dan lesson |
| `apps/mobile` | Expo SDK 58, React Native 0.88.1, Expo Router | Onboarding, register/login, profil, katalog, kurikulum, detail lesson, dan progres course |
| `infra` | Docker Compose | PostgreSQL lokal |
| `packages` | Workspace bersama | Masih kosong |

Siswa yang login dapat melanjutkan dari lesson terakhir melalui kartu **Lanjut Belajar** di beranda mobile. Akses lesson premium memerlukan hak akses (`UserEntitlement`) yang aktif. Pembayaran, pengelolaan hak akses lewat aplikasi, dan mesin kuis belum tersedia.

## Dokumentasi

- [Panduan AI](AGENTS.md): titik masuk konteks untuk coding assistant.
- [Arsitektur dan domain](docs/architecture.md): struktur aplikasi, model data, alur, dan fitur yang tersedia.
- [Kontrak API](docs/api.md): endpoint, autentikasi, payload, dan aturan akses.
- [Development](docs/development.md): setup lengkap, environment, pemeriksaan, dan masalah yang diketahui.
- [Upload dan update GitHub](docs/github.md): pemeriksaan file, commit pertama, remote, push, dan update berikutnya.
- Panduan framework per aplikasi: [admin](apps/admin/AGENTS.md), [API](apps/api/AGENTS.md), [mobile](apps/mobile/AGENTS.md).

## Menjalankan secara lokal

Prasyarat: Node.js yang kompatibel dengan dependency aplikasi, pnpm, Docker dengan Compose. Versi Node belum dipatok di root; admin mencantumkan `pnpm@12.18.0`.

Jalankan dari root repository:

```bash
pnpm install
docker compose -f infra/docker-compose.yml up -d
```

Buat `apps/api/.env` dari contoh yang tersedia jika belum ada, tanpa menimpa konfigurasi lokal yang sudah dipakai:

```bash
cp -n apps/api/.env.example apps/api/.env
```

Isi secret lokal Anda sendiri. Contoh konfigurasi:

```dotenv
DATABASE_URL=postgresql://korea_user:korea_dev_password@localhost:5433/korea_lms?schema=public
JWT_ACCESS_SECRET=<isi-dengan-secret-acak-lokal>
PORT=3005
NODE_ENV=development
```

Kredensial database contoh mengikuti Compose untuk development. Generate client dan terapkan migration:

```bash
pnpm --dir apps/api exec prisma generate --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate dev --config prisma7.config.ts
```

Atur URL backend untuk kedua aplikasi:

- `apps/admin/.env.local`: `API_BASE_URL=http://localhost:3005/api/v1`
- `apps/mobile/.env.local`: `EXPO_PUBLIC_API_URL=http://localhost:3005/api/v1`. Untuk perangkat fisik, ganti `localhost` dengan alamat IP komputer yang dapat dijangkau perangkat.

Jalankan masing-masing aplikasi pada terminal terpisah:

```bash
pnpm dev:api
pnpm dev:admin
pnpm dev:mobile
```

| Layanan | Alamat default |
| --- | --- |
| Admin | `http://localhost:3000` |
| API | `http://localhost:3005/api/v1` jika mengikuti contoh `.env` (`3001` jika `PORT` tidak disetel) |
| Swagger (non-production) | `http://localhost:3005/docs` |
| Health API | `http://localhost:3005/api/v1/health` |
| Health database | `http://localhost:3005/api/v1/health/database` |
| PostgreSQL dari host | `localhost:5433` |
| Mobile | Gunakan URL/QR yang ditampilkan Expo |

Lihat [panduan development](docs/development.md) untuk menyiapkan akun admin dan memeriksa masalah lint, typecheck, atau tes yang sudah diketahui.

## Menggunakan dokumentasi bersama AI

Coding assistant yang mendukung `AGENTS.md` dapat memakai panduan root sebagai konteks awal. Untuk tool yang tidak membacanya otomatis, gunakan prompt berikut:

> Baca AGENTS.md dan README.md di root korea-lms, lalu dokumen terkait di docs/ dan AGENTS.md aplikasi yang akan diubah. Gunakan source aktual sebagai sumber kebenaran. Tugas saya: [jelaskan perubahan yang diinginkan].

Perbarui dokumentasi bersama perubahan fitur supaya sesi AI berikutnya tetap mendapatkan konteks terbaru.
