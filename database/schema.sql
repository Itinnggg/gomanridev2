-- ================================================
-- GOMANRide Database Schema
-- ================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- PROFILES TABLE
-- ================================================
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nama TEXT NOT NULL,
  nomor_hp TEXT,
  foto_profil TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- SETTINGS TABLE
-- ================================================
CREATE TABLE public.settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.settings (key, value) VALUES
  ('app_name', 'GOMANRide'),
  ('whatsapp_number', '628123456789'),
  ('logo_url', ''),
  ('theme', 'dark');

-- ================================================
-- BANNERS TABLE
-- ================================================
CREATE TABLE public.banners (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  judul TEXT NOT NULL,
  deskripsi TEXT,
  gambar_url TEXT,
  link TEXT,
  urutan INT DEFAULT 0,
  aktif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- TESTIMONI TABLE
-- ================================================
CREATE TABLE public.testimoni (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  foto_url TEXT,
  rating INT DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  komentar TEXT NOT NULL,
  layanan TEXT DEFAULT 'ride' CHECK (layanan IN ('ride', 'food', 'send')),
  aktif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- RESTORAN TABLE
-- ================================================
CREATE TABLE public.restoran (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  foto_url TEXT,
  kategori TEXT NOT NULL,
  rating DECIMAL(2,1) DEFAULT 0,
  jarak TEXT,
  estimasi_waktu TEXT,
  min_pesanan INT DEFAULT 0,
  aktif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- MENU TABLE
-- ================================================
CREATE TABLE public.menu (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restoran_id UUID REFERENCES public.restoran ON DELETE CASCADE,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  foto_url TEXT,
  harga INT NOT NULL,
  kategori TEXT,
  tersedia BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- PESANAN TABLE
-- ================================================
CREATE TABLE public.pesanan (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  kode_pesanan TEXT UNIQUE NOT NULL DEFAULT 'GR-' || UPPER(SUBSTRING(uuid_generate_v4()::TEXT, 1, 8)),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  nama_customer TEXT NOT NULL,
  nomor_hp TEXT NOT NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('ride', 'food', 'send')),
  status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'dikonfirmasi', 'diproses', 'selesai', 'dibatalkan')),
  catatan TEXT,
  total_harga INT DEFAULT 0,
  -- Ride fields
  lokasi_jemput TEXT,
  lokasi_tujuan TEXT,
  -- Send fields
  alamat_pengambilan TEXT,
  alamat_tujuan TEXT,
  nama_penerima TEXT,
  -- Food fields
  restoran_id UUID REFERENCES public.restoran(id),
  alamat_pengiriman TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- ITEM PESANAN TABLE (for food orders)
-- ================================================
CREATE TABLE public.item_pesanan (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  pesanan_id UUID REFERENCES public.pesanan ON DELETE CASCADE,
  menu_id UUID REFERENCES public.menu(id) ON DELETE SET NULL,
  nama_menu TEXT NOT NULL,
  harga INT NOT NULL,
  jumlah INT NOT NULL DEFAULT 1,
  subtotal INT NOT NULL
);

-- ================================================
-- NOTIFIKASI TABLE
-- ================================================
CREATE TABLE public.notifikasi (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  pesanan_id UUID REFERENCES public.pesanan(id) ON DELETE SET NULL,
  judul TEXT NOT NULL,
  pesan TEXT NOT NULL,
  tipe TEXT DEFAULT 'info' CHECK (tipe IN ('info', 'sukses', 'peringatan', 'konfirmasi')),
  dibaca BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- ROW LEVEL SECURITY
-- ================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimoni ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restoran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pesanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_pesanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifikasi ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin can view all profiles" ON public.profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Public read for banners, testimoni, restoran, menu
CREATE POLICY "Public can read banners" ON public.banners FOR SELECT USING (aktif = true);
CREATE POLICY "Admin can manage banners" ON public.banners FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Public can read testimoni" ON public.testimoni FOR SELECT USING (aktif = true);
CREATE POLICY "Admin can manage testimoni" ON public.testimoni FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Public can read restoran" ON public.restoran FOR SELECT USING (aktif = true);
CREATE POLICY "Admin can manage restoran" ON public.restoran FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Public can read menu" ON public.menu FOR SELECT USING (tersedia = true);
CREATE POLICY "Admin can manage menu" ON public.menu FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Settings policies
CREATE POLICY "Public can read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admin can manage settings" ON public.settings FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Pesanan policies (no customer auth - public insert, admin manages all)
CREATE POLICY "Anyone can create pesanan" ON public.pesanan FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can manage all pesanan" ON public.pesanan FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Item pesanan policies
CREATE POLICY "Anyone can create items" ON public.item_pesanan FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can manage items" ON public.item_pesanan FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Notifikasi policies (admin-only, informational broadcast - no customer login)
CREATE POLICY "Admin can manage notifikasi" ON public.notifikasi FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ================================================
-- TRIGGERS
-- ================================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nama, nomor_hp, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', NEW.email),
    NEW.raw_user_meta_data->>'nomor_hp',
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_pesanan_updated_at BEFORE UPDATE ON public.pesanan
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ================================================
-- SAMPLE DATA
-- ================================================

INSERT INTO public.restoran (nama, deskripsi, foto_url, kategori, rating, jarak, estimasi_waktu, min_pesanan) VALUES
  ('Warung Nasi Padang Sari', 'Nasi Padang autentik dengan lauk pilihan', '', 'Nasi', 4.8, '1.2 km', '20 menit', 15000),
  ('Bakso Malang Pak Budi', 'Bakso kenyal dengan kuah segar khas Malang', '', 'Bakso', 4.7, '0.8 km', '15 menit', 10000),
  ('Ayam Geprek Bu Siti', 'Ayam geprek sambel bawang pedas nampol', '', 'Ayam', 4.9, '1.5 km', '25 menit', 12000),
  ('Mie Ayam Mas Yanto', 'Mie ayam topping lengkap dengan pangsit goreng', '', 'Mie', 4.6, '2.0 km', '20 menit', 10000),
  ('Es Teh Pak Jono', 'Minuman segar berbagai varian, cocok menemani makan', '', 'Minuman', 4.5, '0.5 km', '10 menit', 5000);

INSERT INTO public.testimoni (nama, rating, komentar, layanan) VALUES
  ('Budi Santoso', 5, 'Drivernya ramah, tepat waktu, dan kendaraannya bersih. Puas banget!', 'ride'),
  ('Siti Rahayu', 5, 'Makanannya datang masih panas, packing rapi. GOMANFood recommended!', 'food'),
  ('Ahmad Fauzi', 4, 'Barangnya sampai utuh dan aman. Pengiriman cepat, mantap!', 'send'),
  ('Dewi Putri', 5, 'Sudah langganan GOMANRide. Paling aman dan nyaman di daerah sini!', 'ride'),
  ('Rian Prasetyo', 5, 'Harga terjangkau, pelayanan bintang 5. Pasti repeat order!', 'food');

INSERT INTO public.banners (judul, deskripsi, urutan) VALUES
  ('Selamat Datang di GOMANRide', 'Transportasi, pesan makanan & pengiriman dalam satu platform', 1),
  ('GOMANFood - Pesan Makan Favorit', 'Ratusan menu dari restoran terpilih di sekitar kamu', 2),
  ('GOMANSend - Kirim Barang Aman', 'Pengiriman cepat dan terpercaya ke seluruh kota', 3);
