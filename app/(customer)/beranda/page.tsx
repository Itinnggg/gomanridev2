'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Car, ShoppingBag, Package, Star, ChevronRight, Zap, Shield, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Testimoni, Banner } from '@/types'

export default function BerandaPage() {
  const [testimoni, setTestimoni] = useState<Testimoni[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [currentBanner, setCurrentBanner] = useState(0)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('testimoni').select('*').eq('aktif', true).order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setTestimoni(data)
    })
    supabase.from('banners').select('*').eq('aktif', true).order('urutan').then(({ data }) => {
      if (data) setBanners(data)
    })
  }, [])

  useEffect(() => {
    if (banners.length < 2) return
    const interval = setInterval(() => setCurrentBanner(c => (c + 1) % banners.length), 4000)
    return () => clearInterval(interval)
  }, [banners])

  const services = [
    { href: '/pesanan?tab=ride', icon: Car, label: 'GOMANRide', desc: 'Antar jemput', color: 'from-green-50 to-emerald-50', iconColor: 'text-green-600' },
    { href: '/pesanan?tab=food', icon: ShoppingBag, label: 'GOMANFood', desc: 'Pesan makan', color: 'from-orange-50 to-amber-50', iconColor: 'text-orange-500' },
    { href: '/pesanan?tab=send', icon: Package, label: 'GOMANSend', desc: 'Kirim barang', color: 'from-blue-50 to-cyan-50', iconColor: 'text-blue-500' },
  ]

  const keunggulan = [
    { icon: Zap, title: 'Cepat & Responsif', desc: 'Driver standby siap antar kapan saja' },
    { icon: Shield, title: 'Aman & Terpercaya', desc: 'Layanan terpercaya dengan track record terbaik' },
    { icon: Clock, title: 'Tepat Waktu', desc: 'Komitmen penuh untuk ketepatan waktu Anda' },
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative overflow-hidden px-4 pt-12 pb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-green-50 to-transparent pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center relative"
        >
          <div className="inline-flex items-center gap-2 bg-[var(--goman-green-light)] border border-green-200 rounded-full px-4 py-1.5 mb-4">
            <span className="w-2 h-2 bg-[var(--goman-green)] rounded-full animate-pulse" />
            <span className="text-[var(--goman-green-dark)] text-xs font-medium">Driver Online</span>
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Car size={28} className="text-[var(--goman-green)]" />
            <h1 className="text-3xl font-black text-[var(--goman-text)] tracking-tight">GOMAN<span className="text-[var(--goman-green)]">Ride</span></h1>
          </div>
          <p className="text-[var(--goman-text-soft)] text-sm">Transportasi • Makanan • Pengiriman</p>
        </motion.div>
      </div>

      {/* Banner Carousel */}
      {banners.length > 0 && (
        <div className="mx-4 mb-6">
          <div className="relative overflow-hidden rounded-2xl">
            <motion.div
              key={currentBanner}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-5 min-h-[100px]"
            >
              <h3 className="text-[var(--goman-text)] font-bold text-base mb-1">{banners[currentBanner]?.judul}</h3>
              <p className="text-[var(--goman-text-soft)] text-sm">{banners[currentBanner]?.deskripsi}</p>
            </motion.div>
            {banners.length > 1 && (
              <div className="absolute bottom-3 right-4 flex gap-1">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentBanner(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentBanner ? 'bg-[var(--goman-green)] w-4' : 'bg-green-200'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Services */}
      <div className="px-4 mb-8">
        <h2 className="text-[var(--goman-text)] font-bold text-lg mb-4">Layanan Kami</h2>
        <div className="grid grid-cols-3 gap-3">
          {services.map(({ href, icon: Icon, label, desc, color, iconColor }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={href}>
                <div className={`bg-gradient-to-br ${color} border border-[var(--goman-border)] rounded-2xl p-4 text-center hover:scale-105 transition-transform active:scale-95 shadow-sm`}>
                  <div className={`${iconColor} flex justify-center mb-2`}>
                    <Icon size={26} strokeWidth={1.8} />
                  </div>
                  <p className="text-[var(--goman-text)] text-xs font-semibold">{label}</p>
                  <p className="text-[var(--goman-text-soft)] text-[10px] mt-0.5">{desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Keunggulan */}
      <div className="px-4 mb-8">
        <h2 className="text-[var(--goman-text)] font-bold text-lg mb-4">Mengapa Pilih Kami?</h2>
        <div className="space-y-3">
          {keunggulan.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="glass-card p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 bg-[var(--goman-green-light)] rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon size={18} className="text-[var(--goman-green)]" />
              </div>
              <div>
                <p className="text-[var(--goman-text)] text-sm font-semibold">{title}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-0.5">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Testimoni */}
      {testimoni.length > 0 && (
        <div className="px-4 mb-8">
          <h2 className="text-[var(--goman-text)] font-bold text-lg mb-4">Kata Pelanggan</h2>
          <div className="space-y-3">
            {testimoni.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="glass-card p-4"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 bg-[var(--goman-green-light)] rounded-full flex items-center justify-center">
                    <span className="text-[var(--goman-green-dark)] font-bold text-sm">{t.nama[0]}</span>
                  </div>
                  <div>
                    <p className="text-[var(--goman-text)] text-sm font-semibold">{t.nama}</p>
                    <div className="flex">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} size={10} className="text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <span className="ml-auto text-[10px] text-[var(--goman-text-soft)] bg-[var(--goman-bg)] px-2 py-0.5 rounded-full border border-[var(--goman-border)]">
                    {t.layanan === 'ride' ? '🚗' : t.layanan === 'food' ? '🍔' : '📦'}
                  </span>
                </div>
                <p className="text-[var(--goman-text-soft)] text-xs leading-relaxed">"{t.komentar}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="px-4 mb-6">
        <Link href="/pesanan">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] transition-colors rounded-2xl p-4 flex items-center justify-between glow-green"
          >
            <div>
              <p className="text-white font-black text-base">Pesan Sekarang</p>
              <p className="text-white/80 text-xs">Driver siap melayani Anda</p>
            </div>
            <ChevronRight size={22} className="text-white" />
          </motion.div>
        </Link>
      </div>
    </div>
  )
}
