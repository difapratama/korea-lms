# Panduan development

[Kembali ke README](../README.md) · [Arsitektur](architecture.md) · [Kontrak API](api.md)

## Toolchain dan instalasi

- Gunakan pnpm; workspace root mencakup `apps/*` dan `packages/*`.
- Root belum mematok versi Node atau `packageManager`. `apps/admin/package.json` mencantumkan `pnpm@12.18.0`; gunakan runtime yang memenuhi kebutuhan dependency terpasang.
- Instalasi workspace: `pnpm install` dari root.
- Build script dependency yang diizinkan pada workspace mencakup Prisma engines, Prisma, Argon2, dan `@scarf/scarf`.
- Penambahan dependency Expo harus melalui `pnpm --dir apps/mobile exec expo install <package>` agar kompatibel dengan SDK.

## Database dan environment

Compose hanya menjalankan PostgreSQL, bukan aplikasi API/admin/mobile:

```bash
docker compose -f infra/docker-compose.yml up -d
docker compose -f infra/docker-compose.yml ps
docker compose -f infra/docker-compose.yml logs postgres
docker compose -f infra/docker-compose.yml down
```

Image `postgres:17`, container `korea-lms-postgres`, database `korea_lms`. Port host `127.0.0.1:5433` dipetakan ke port container `5432`. Data berada pada named volume `postgres_data`; `down` tanpa `-v` mempertahankan volume.

API membaca `.env` dari direktori aplikasi ketika dijalankan dengan script workspace. Variabel yang digunakan source:

| Variabel | Kegunaan | Default |
| --- | --- | --- |
| `DATABASE_URL` | Koneksi Prisma runtime dan CLI | Wajib |
| `JWT_ACCESS_SECRET` | Signing/verifikasi access token | Wajib untuk auth |
| `PORT` | Port server | `3001` jika tidak disetel; `.env.example` memakai `3005` |
| `NODE_ENV` | Menonaktifkan Swagger jika `production` | Swagger aktif bila bukan `production` |

Contoh URL lokal dan file `.env` ada di [README](../README.md). Durasi token saat ini hardcoded di `auth.service.ts`, bukan environment.

Admin memakai `API_BASE_URL=http://localhost:3005/api/v1` di `apps/admin/.env.local` untuk request backend dari server. Restart server admin setelah mengubah environment. Route login/logout dan proxy backend berada di `apps/admin/app/api/`; jangan menaruh route di `src/app/` karena Next.js mengabaikannya ketika folder root `app/` tersedia. Login menyimpan token pada cookie HttpOnly melalui route session.

Mobile memakai `EXPO_PUBLIC_API_URL=http://localhost:3005/api/v1` di `apps/mobile/.env.local`. Pada perangkat fisik, gunakan IP komputer yang dapat dijangkau perangkat pada jaringan lokal. API mendengarkan di `0.0.0.0` dan aplikasi mobile menyimpan token dengan Expo SecureStore. Sesuaikan kedua URL dengan `PORT` API yang digunakan.

### Prisma

Jalankan dari root:

```bash
pnpm --dir apps/api exec prisma generate --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate dev --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate status --config prisma7.config.ts
pnpm --dir apps/api exec prisma studio --config prisma7.config.ts
```

Untuk perubahan schema, edit `apps/api/prisma/schema.prisma`, lalu buat migration bernama sesuai perubahan:

```bash
pnpm --dir apps/api exec prisma migrate dev --config prisma7.config.ts --name nama_perubahan
pnpm --dir apps/api exec prisma generate --config prisma7.config.ts
```

Review SQL migration dan dampak relasi sebelum dipakai. Generator yang aktif mengeluarkan client ke `apps/api/src/generated/prisma`, format `cjs`. Folder `apps/api/generated/prisma` juga ada pada checkout yang diperiksa, tetapi bukan output schema saat ini. Jangan memakai salinan itu sebagai sumber model.

Belum ada seed admin atau script bootstrap akun admin. Registrasi hanya membuat `STUDENT`; pengujian endpoint admin membutuhkan akun yang role-nya sudah diatur menjadi `ADMIN` pada database development, misalnya melalui Prisma Studio setelah registrasi.

## Menjalankan aplikasi

```bash
pnpm dev:api
pnpm dev:admin
pnpm dev:mobile
```

Ketiganya dijalankan pada terminal terpisah. Alternatif platform mobile:

```bash
pnpm --dir apps/mobile android
pnpm --dir apps/mobile ios
pnpm --dir apps/mobile web
```

Script platform menjalankan Expo development server, bukan build distribusi. Origin browser yang diizinkan API saat ini hanya `http://localhost:3000`; request langsung dari Expo web pada origin lain belum tercakup.

Splash screen mobile memakai logo Sarang dari `apps/mobile/assets/images/sarang-splash.png`, hasil konversi dari `assets/sarang-icon.jpg`. Jika konfigurasi splash di `apps/mobile/app.json` berubah, buat ulang build native Android/iOS untuk melihat tampilan peluncuran; Expo Go tidak menampilkan splash native secara akurat.

Untuk mencoba **Study → Listening**, terbitkan soal dari dashboard admin dengan URL MP3 langsung yang dapat dijangkau perangkat. `expo-audio` SDK 58 tersedia di Expo Go yang kompatibel; buat ulang development build jika build yang dipakai dibuat sebelum dependensi audio ditambahkan.

## Pemeriksaan kode

Perintah berikut tersedia dari script/config repository, tetapi bukan jaminan semuanya sudah lulus pada baseline:

| Area | Perintah dari root |
| --- | --- |
| API build | `pnpm --dir apps/api build` |
| API lint | `pnpm --dir apps/api lint` |
| API unit test | `pnpm --dir apps/api test` |
| API e2e | `pnpm --dir apps/api test:e2e` |
| Admin lint | `pnpm --dir apps/admin lint` |
| Admin typecheck | `pnpm --dir apps/admin exec tsc --noEmit` |
| Admin build | `pnpm --dir apps/admin build` |
| Mobile lint | `pnpm --dir apps/mobile lint` |
| Mobile typecheck | `pnpm --dir apps/mobile exec tsc --noEmit` |

API memakai Vitest. E2e mengimpor seluruh `AppModule`, sehingga konfigurasi environment dan dependency aplikasi perlu tersedia. Untuk perubahan mobile, panduan aplikasi mewajibkan lint dan typecheck. Mobile sudah memiliki konfigurasi ESLint.

## Masalah yang diketahui

1. **Tes API masih template lama.** Unit test controller gagal karena tidak menyediakan `PrismaService`. E2e masih mengharapkan `/` mengembalikan `Hello World!`, tetapi mendapat 404. Tes yang ada belum mencakup fitur LMS.
2. **Panduan generik ESM berbeda dari konfigurasi.** `apps/api/AGENTS.md` menyebut proyek ESM, tetapi `package.json`, `tsconfig.json`, dan generator Prisma menyatakan CommonJS.

## Alur mengembangkan fitur berikutnya

1. Baca `AGENTS.md` root dan panduan aplikasi yang terdampak.
2. Cocokkan kebutuhan dengan schema, controller, service, dan status implementasi di dokumen arsitektur.
3. Bila menambah kontrak backend: tentukan DTO, aturan akses, response, dan kebutuhan migration; ikuti pola modul yang ada.
4. Bila mengubah integrasi frontend: gunakan kontrak `/api/v1` dan mekanisme sesi yang sudah ada di aplikasi terkait. Perbarui dokumentasi jika konfigurasi atau perilakunya berubah.
5. Jalankan pemeriksaan relevan, laporkan blocker baseline secara terpisah, dan perbarui dokumentasi.

Deployment CI/CD, hosting, distribusi mobile/EAS, dan konfigurasi production belum ditetapkan oleh repository. Script `nest deploy` yang tersedia di manifest tidak dengan sendirinya berarti deployment telah dikonfigurasi.
