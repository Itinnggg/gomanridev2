'use client'
import { motion } from 'framer-motion'
import { Car, ShoppingBag, Package, MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { buildWhatsAppUrl } from '@/utils'

export default function ProfilePage() {
  const [waNumber, setWaNumber] = useState('628123456789')
  const [appName, setAppName] = useState('GOMANRide')

  useEffect(() => {
    createClient().from('settings').select('key, value').then(({ data }) => {
      if (data) {
        const wa = data.find(s => s.key === 'whatsapp_number')?.value
        const name = data.find(s => s.key === 'app_name')?.value
        if (wa) setWaNumber(wa)
        if (name) setAppName(name)
      }
    })
  }, [])

  const layanan = [
    { icon: Car, label: 'GOMANRide', desc: 'Layanan antar jemput pribadi ke mana saja', color: 'bg-green-50', iconColor: 'text-green-600' },
    { icon: ShoppingBag, label: 'GOMANFood', desc: 'Pesan makanan dari restoran favorit di sekitar', color: 'bg-orange-50', iconColor: 'text-orange-500' },
    { icon: Package, label: 'GOMANSend', desc: 'Kirim barang cepat dan aman', color: 'bg-blue-50', iconColor: 'text-blue-500' },
  ]

  return (
    <div className="min-h-screen">
      <div className="px-4 pt-12 pb-6">
        <h1 className="text-2xl font-black text-[var(--goman-text)] mb-1">Tentang {appName}</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mb-6">Layanan transportasi, makanan & pengiriman terpercaya</p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6 text-center">
          <div className="w-16 h-16 bg-[var(--goman-green-light)] rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Car size={28} className="text-[var(--goman-green)]" />
          </div>
          <p className="text-[var(--goman-text)] font-black text-lg">{appName}</p>
          <p className="text-[var(--goman-text-soft)] text-xs mt-1">Driver tunggal, pelayanan personal dan terpercaya</p>
          <div className="inline-flex items-center gap-2 bg-[var(--goman-green-light)] border border-green-200 rounded-full px-3 py-1 mt-3">
            <span className="w-1.5 h-1.5 bg-[var(--goman-green)] rounded-full animate-pulse" />
            <span className="text-[var(--goman-green-dark)] text-xs font-medium">Siap Melayani</span>
          </div>
        </motion.div>

        <div className="mb-6">
          <h2 className="text-[var(--goman-text)] font-bold mb-3 text-sm">Layanan Kami</h2>
          <div className="space-y-3">
            {layanan.map(({ icon: Icon, label, desc, color, iconColor }, i) => (
              <motion.div key={label} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className="glass-card p-4 flex items-center gap-3">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} className={iconColor} />
                </div>
                <div>
                  <p className="text-[var(--goman-text)] text-sm font-semibold">{label}</p>
                  <p className="text-[var(--goman-text-soft)] text-xs mt-0.5">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-[var(--goman-text)] font-bold mb-3 text-sm">Cara Memesan</h2>
          <div className="glass-card p-4 space-y-3">
            {[
              'Buka halaman Pesan, pilih layanan yang dibutuhkan',
              'Isi data dan lokasi pada form',
              'Tekan tombol Pesan Sekarang, akan diarahkan ke WhatsApp',
              'Pembayaran dilakukan setelah pesanan dikonfirmasi',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 bg-[var(--goman-green-light)] text-[var(--goman-green-dark)] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                <p className="text-[var(--goman-text-soft)] text-xs leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <a href={buildWhatsAppUrl(waNumber, `Halo, saya ingin bertanya tentang layanan ${appName}`)} target="_blank" rel="noopener noreferrer">
          <motion.div whileTap={{ scale: 0.98 }} className="bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] transition-colors rounded-2xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <MessageCircle size={16} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Hubungi Kami</p>
              <p className="text-white/80 text-xs">Ada pertanyaan? Chat langsung via WhatsApp</p>
            </div>
          </motion.div>
        </a>
      </div>
    </div>
  )
}
