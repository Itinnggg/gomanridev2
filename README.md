# GOMANRide

Website transportasi pribadi full-stack — GOMANRide, GOMANFood, GOMANSend dalam satu platform. Production-ready dengan Next.js 15, Supabase, dan deployment ke Vercel.

## Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Animasi**: Framer Motion
- **Form**: React Hook Form + Zod
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Deployment**: Vercel

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat project baru di supabase.com
2. Buka SQL Editor, jalankan seluruh isi file `database/schema.sql`
3. Ini akan membuat semua tabel, RLS policies, triggers, dan sample data (5 restoran, 5 testimoni, 3 banner)

### 3. Environment Variables

Edit `.env.local` dengan kredensial Supabase Anda:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxx...
NEXT_PUBLIC_ADMIN_WHATSAPP=628123456789
```

Ambil URL dan anon key dari Project Settings -> API di dashboard Supabase.

### 4. Buat Akun Admin

Setelah signup customer pertama (lewat halaman /auth/register), ubah role-nya jadi admin lewat SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE id = 'uuid-user-anda';
```

Cari UUID di tabel auth.users atau profiles.

### 5. Jalankan

```bash
npm run dev
```

Buka http://localhost:3000 - otomatis redirect ke /beranda.

## Struktur Folder

```
app/
  (customer)/        -> 4 halaman customer: beranda, pesanan, notifikasi, profile
  (admin)/admin/      -> 9 halaman admin: dashboard, pesanan, restoran, menu, dst
  auth/               -> login & register
components/
  customer/           -> RideForm, SendForm, FoodSection
  admin/              -> AdminSidebar
  layout/             -> BottomNav
lib/supabase/         -> client & server Supabase instance
types/                -> TypeScript types
utils/                -> helper functions (format rupiah, WhatsApp builder, dll)
database/schema.sql    -> skema database lengkap + RLS + sample data
proxy.ts               -> middleware proteksi route /admin
```

## Cara Kerja Pemesanan

Setiap pesanan (Ride/Food/Send) disimpan ke Supabase dan otomatis membuka WhatsApp dengan pesan yang sudah terformat, dikirim ke nomor admin yang diatur di halaman Pengaturan. Customer membayar langsung via WhatsApp setelah admin konfirmasi - tidak ada payment gateway.

## Deploy ke Vercel

```bash
vercel
```

Tambahkan environment variables yang sama di Vercel dashboard (Settings -> Environment Variables).

## Catatan

- Hanya ada satu driver (Anda) - semua pesanan masuk ke dashboard admin yang sama
- Upload foto restoran/menu/banner via Supabase Storage perlu disetup manual (saat ini foto_url berupa text field, bisa diisi link gambar)
- Jalankan database/schema.sql di SQL Editor Supabase SEBELUM mencoba login/register
