'use client'
import { motion } from 'framer-motion'
import { Bell, Car, ShoppingBag, Package, MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { buildWhatsAppUrl } from '@/utils'

export default function NotifikasiPage() {
  const [waNumber, setWaNumber] = useState('628123456789')

  useEffect(() => {
    createClient().from('settings').select('key, value').then(({ data }) => {
      const wa = data?.find(s => s.key === 'whatsapp_number')?.value
      if (wa) setWaNumber(wa)
    })
  }, [])

  return (
    <div className="min-h-screen">
      <div className="px-4 pt-12 pb-6">
        <h1 className="text-2xl font-black text-[var(--goman-text)] mb-1">Notifikasi</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mb-6">Status dan informasi pesanan Anda</p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 text-center mb-6">
          <div className="w-14 h-14 bg-[var(--goman-green-light)] rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Bell size={24} className="text-[var(--goman-green)]" />
          </div>
          <p className="text-[var(--goman-text)] font-semibold text-sm mb-1">Pantau Pesanan via WhatsApp</p>
          <p className="text-[var(--goman-text-soft)] text-xs leading-relaxed">
            Status dan konfirmasi pesanan Anda akan dikirimkan langsung melalui WhatsApp setelah pesanan diproses oleh admin.
          </p>
        </motion.div>

        <div className="space-y-3 mb-6">
          {[
            { icon: Car, text: 'Pesanan GOMANRide akan dikonfirmasi via chat WhatsApp' },
            { icon: ShoppingBag, text: 'Status pesanan GOMANFood diinfokan saat makanan diantar' },
            { icon: Package, text: 'Update pengiriman GOMANSend dikirim langsung ke nomor Anda' },
          ].map(({ icon: Icon, text }, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="glass-card p-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-[var(--goman-green-light)] rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon size={16} className="text-[var(--goman-green)]" />
              </div>
              <p className="text-[var(--goman-text-soft)] text-xs leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>

        <a href={buildWhatsAppUrl(waNumber, 'Halo, saya ingin menanyakan status pesanan saya')} target="_blank" rel="noopener noreferrer">
          <motion.div whileTap={{ scale: 0.98 }} className="bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] transition-colors rounded-2xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <MessageCircle size={16} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Cek Status Pesanan</p>
              <p className="text-white/80 text-xs">Chat admin langsung via WhatsApp</p>
            </div>
          </motion.div>
        </a>
      </div>
    </div>
  )
}
