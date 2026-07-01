import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { JenisPesanan, StatusPesanan } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString))
}

export function formatDateShort(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function getStatusColor(status: StatusPesanan): string {
  const colors = {
    menunggu: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    dikonfirmasi: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    diproses: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    selesai: 'bg-green-500/20 text-green-400 border-green-500/30',
    dibatalkan: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return colors[status] || colors.menunggu
}

export function getStatusLabel(status: StatusPesanan): string {
  const labels = {
    menunggu: 'Menunggu',
    dikonfirmasi: 'Dikonfirmasi',
    diproses: 'Diproses',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
  }
  return labels[status] || status
}

export function getJenisLabel(jenis: JenisPesanan): string {
  const labels = {
    ride: '🚗 GOMANRide',
    food: '🍔 GOMANFood',
    send: '📦 GOMANSend',
  }
  return labels[jenis] || jenis
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = phone.replace(/\D/g, '')
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${cleaned}?text=${encoded}`
}

export function buildRideWhatsApp(adminPhone: string, data: {
  nama: string
  nomor_hp: string
  lokasi_jemput: string
  lokasi_tujuan: string
  catatan?: string
}): string {
  const msg = `🚗 *Pesanan GOMANRide*\n\n👤 Nama: ${data.nama}\n📱 No. HP: ${data.nomor_hp}\n📍 Jemput: ${data.lokasi_jemput}\n🎯 Tujuan: ${data.lokasi_tujuan}${data.catatan ? `\n📝 Catatan: ${data.catatan}` : ''}\n\n_Pesanan dari GOMANRide App_`
  return buildWhatsAppUrl(adminPhone, msg)
}

export function buildSendWhatsApp(adminPhone: string, data: {
  nama: string
  nomor_hp: string
  alamat_pengambilan: string
  alamat_tujuan: string
  nama_penerima: string
  catatan?: string
}): string {
  const msg = `📦 *Pesanan GOMANSend*\n\n👤 Pengirim: ${data.nama}\n📱 No. HP: ${data.nomor_hp}\n📍 Ambil: ${data.alamat_pengambilan}\n🎯 Tujuan: ${data.alamat_tujuan}\n👥 Penerima: ${data.nama_penerima}${data.catatan ? `\n📝 Catatan: ${data.catatan}` : ''}\n\n_Pesanan dari GOMANRide App_`
  return buildWhatsAppUrl(adminPhone, msg)
}

export function buildFoodWhatsApp(adminPhone: string, data: {
  nama: string
  nomor_hp: string
  restoran: string
  items: { nama: string; jumlah: number; harga: number }[]
  total: number
  alamat: string
  catatan?: string
}): string {
  const itemList = data.items.map(i => `  - ${i.nama} x${i.jumlah} = ${formatRupiah(i.harga * i.jumlah)}`).join('\n')
  const msg = `🍔 *Pesanan GOMANFood*\n\n👤 Nama: ${data.nama}\n📱 No. HP: ${data.nomor_hp}\n🏪 Restoran: ${data.restoran}\n\n🛒 *Item Pesanan:*\n${itemList}\n\n💰 Total: ${formatRupiah(data.total)}\n📍 Kirim ke: ${data.alamat}${data.catatan ? `\n📝 Catatan: ${data.catatan}` : ''}\n\n_Pesanan dari GOMANRide App_`
  return buildWhatsAppUrl(adminPhone, msg)
}
