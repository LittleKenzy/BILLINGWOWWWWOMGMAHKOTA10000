# RENTAL PS MAHKOTA — Sistem Billing

Sistem billing rental PlayStation production-ready untuk **RENTAL PS MAHKOTA**, Sidoarjo.

## Tech Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **Backend:** Next.js Server Actions, Prisma ORM
- **Database:** SQLite (default, file `prisma/dev.db`) atau PostgreSQL (production)
- **Auth:** JWT (cookie session), bcrypt

## Setup

### 1. Environment

File `.env` sudah berisi konfigurasi default untuk **SQLite** (tanpa perlu install PostgreSQL):

- `DATABASE_URL="file:./prisma/dev.db"` — database file di folder `prisma/`
- `JWT_SECRET` — rahasia untuk JWT (ganti di production)

Untuk production dengan **PostgreSQL**, ganti di `.env`:

```
DATABASE_URL="postgresql://user:password@host:5432/rental_ps_mahkota"
```

Lalu ubah di `prisma/schema.prisma`: `provider = "postgresql"` dan jalankan `npx prisma db push` lagi.

### 2. Database (pertama kali)

Jalankan sekali untuk membuat tabel dan data awal:

```bash
# Sync schema ke database (SQLite: buat file prisma/dev.db)
npx prisma db push

# Seed user & data awal (kategori, produk contoh, TV, PS)
npm run db:seed
```

### 3. Login default

Setelah seed:

- **Email:** `owner@mahkota.com`
- **Password:** `admin123`

**Ganti password setelah login pertama.**

### 4. Jalankan development

```bash
npm run dev
```

Buka http://localhost:3000 → redirect ke `/login`. Setelah login, akses dashboard dan semua menu.

## Fitur

- **Auth:** Login, session, protected routes
- **Dashboard:** Pendapatan hari/bulan, PS aktif, PS tersedia, grafik mingguan
- **Billing:** Start/stop billing per TV+PS, durasi tetap atau open time, tarif per jam (PS3/PS4/PS5), update realtime (polling 2 detik)
- **Pesanan:** Tambah makanan/minuman ke billing aktif
- **PS Management:** CRUD PS, status (Available / In Use / Maintenance), assign ke TV
- **TV Management:** CRUD TV, assign PS ke TV
- **Produk & Kategori:** CRUD kategori (Minuman, Makanan, Snack), CRUD produk
- **Riwayat Transaksi:** Daftar transaksi, filter Hari Ini / Minggu Ini / Bulan Ini
- **Saldo:** Total saldo hari ini dan keseluruhan
- **Settings:** Info rental (nama, alamat, telp, Instagram)

## Scripts

| Script | Keterangan |
|--------|------------|
| `npm run dev` | Development server |
| `npm run build` | Build production |
| `npm run start` | Jalankan production build |
| `npm run db:push` | Sync schema Prisma ke database |
| `npm run db:seed` | Seed user & data awal |
| `npm run db:studio` | Buka Prisma Studio |

## Branding

- **Nama:** RENTAL PS MAHKOTA  
- **Alamat:** Jl Raden Wijaya RT 6 RW 1 Sidokumpul Sidoarjo  
- **Telp:** 082395928309  
- **Instagram:** @mahkota_games  

Tampil di footer dan halaman Settings.
