export type UserRole = 'customer' | 'admin'

export interface Profile {
  id: string
  nama: string
  nomor_hp: string | null
  foto_profil: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Setting {
  id: string
  key: string
  value: string | null
  updated_at: string
}

export interface Banner {
  id: string
  judul: string
  deskripsi: string | null
  gambar_url: string | null
  link: string | null
  urutan: number
  aktif: boolean
  created_at: string
}

export interface Testimoni {
  id: string
  nama: string
  foto_url: string | null
  rating: number
  komentar: string
  layanan: 'ride' | 'food' | 'send'
  aktif: boolean
  created_at: string
}

export interface Restoran {
  id: string
  nama: string
  deskripsi: string | null
  foto_url: string | null
  kategori: string
  rating: number
  jarak: string | null
  estimasi_waktu: string | null
  min_pesanan: number
  aktif: boolean
  created_at: string
  updated_at: string
}

export interface Menu {
  id: string
  restoran_id: string
  nama: string
  deskripsi: string | null
  foto_url: string | null
  harga: number
  kategori: string | null
  tersedia: boolean
  created_at: string
  updated_at: string
  restoran?: Restoran
}

export type StatusPesanan = 'menunggu' | 'dikonfirmasi' | 'diproses' | 'selesai' | 'dibatalkan'
export type JenisPesanan = 'ride' | 'food' | 'send'

export interface Pesanan {
  id: string
  kode_pesanan: string
  customer_id: string | null
  nama_customer: string
  nomor_hp: string
  jenis: JenisPesanan
  status: StatusPesanan
  catatan: string | null
  total_harga: number
  lokasi_jemput: string | null
  lokasi_tujuan: string | null
  alamat_pengambilan: string | null
  alamat_tujuan: string | null
  nama_penerima: string | null
  restoran_id: string | null
  alamat_pengiriman: string | null
  created_at: string
  updated_at: string
  restoran?: Restoran
  item_pesanan?: ItemPesanan[]
  profiles?: Profile
}

export interface ItemPesanan {
  id: string
  pesanan_id: string
  menu_id: string | null
  nama_menu: string
  harga: number
  jumlah: number
  subtotal: number
}

export interface Notifikasi {
  id: string
  customer_id: string
  pesanan_id: string | null
  judul: string
  pesan: string
  tipe: 'info' | 'sukses' | 'peringatan' | 'konfirmasi'
  dibaca: boolean
  created_at: string
}

export interface CartItem {
  menu: Menu
  jumlah: number
}

export interface CheckoutFood {
  nama: string
  nomor_hp: string
  alamat_pengiriman: string
  catatan: string
  restoran: Restoran
  items: CartItem[]
}
