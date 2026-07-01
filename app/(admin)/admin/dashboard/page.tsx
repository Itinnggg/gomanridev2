'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingBag, TrendingUp, Loader, CheckCircle, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Pesanan } from '@/types'
import { formatDate, getStatusColor, getStatusLabel, getJenisLabel } from '@/utils'

interface Stats { total: number; hari_ini: number; diproses: number; selesai: number; customer: number }

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ total: 0, hari_ini: 0, diproses: 0, selesai: 0, customer: 0 })
  const [recentPesanan, setRecentPesanan] = useState<Pesanan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      const today = new Date().toISOString().split('T')[0]
      const [
        { count: total }, { count: hari_ini }, { count: diproses },
        { count: selesai }, { count: customer }, { data: recent },
      ] = await Promise.all([
        supabase.from('pesanan').select('*', { count: 'exact', head: true }),
        supabase.from('pesanan').select('*', { count: 'exact', head: true }).gte('created_at', today),
        supabase.from('pesanan').select('*', { count: 'exact', head: true }).in('status', ['menunggu', 'dikonfirmasi', 'diproses']),
        supabase.from('pesanan').select('*', { count: 'exact', head: true }).eq('status', 'selesai'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
        supabase.from('pesanan').select('*').order('created_at', { ascending: false }).limit(8),
      ])
      setStats({ total: total || 0, hari_ini: hari_ini || 0, diproses: diproses || 0, selesai: selesai || 0, customer: customer || 0 })
      if (recent) setRecentPesanan(recent)
      setLoading(false)
    }
    fetchData()
  }, [])

  const statCards = [
    { label: 'Total Pesanan', value: stats.total, icon: ShoppingBag, bg: 'bg-blue-50', iconColor: 'text-blue-500', border: 'border-blue-100' },
    { label: 'Pesanan Hari Ini', value: stats.hari_ini, icon: TrendingUp, bg: 'bg-[var(--goman-green-light)]', iconColor: 'text-[var(--goman-green)]', border: 'border-green-100' },
    { label: 'Sedang Diproses', value: stats.diproses, icon: Loader, bg: 'bg-orange-50', iconColor: 'text-orange-500', border: 'border-orange-100' },
    { label: 'Pesanan Selesai', value: stats.selesai, icon: CheckCircle, bg: 'bg-emerald-50', iconColor: 'text-emerald-500', border: 'border-emerald-100' },
    { label: 'Total Customer', value: stats.customer, icon: Users, bg: 'bg-purple-50', iconColor: 'text-purple-500', border: 'border-purple-100' },
  ]

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{[1,2,3,4,5].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-[var(--goman-text)]">Dashboard</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mt-1">Selamat datang di panel admin GOMANRide</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(({ label, value, icon: Icon, bg, iconColor, border }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className={`glass-card p-4 border ${border}`}>
            <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} className={iconColor} />
            </div>
            <p className="text-[var(--goman-text)] font-black text-2xl">{value}</p>
            <p className="text-[var(--goman-text-soft)] text-xs mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      <div>
        <h2 className="text-[var(--goman-text)] font-bold text-lg mb-4">Pesanan Terbaru</h2>
        <div className="glass-card overflow-hidden">
          <div className="hidden lg:grid grid-cols-5 px-5 py-3 border-b border-[var(--goman-border)] bg-[var(--goman-bg)]">
            {['Kode', 'Customer', 'Layanan', 'Status', 'Waktu'].map(h => (
              <span key={h} className="text-[var(--goman-text-soft)] text-xs font-medium">{h}</span>
            ))}
          </div>
          {recentPesanan.length === 0 ? (
            <div className="py-12 text-center text-[var(--goman-text-soft)] text-sm">Belum ada pesanan</div>
          ) : (
            recentPesanan.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-2 lg:gap-0 px-5 py-4 border-b border-[var(--goman-border)] last:border-none hover:bg-[var(--goman-bg)] transition-colors">
                <span className="text-[var(--goman-text)] text-xs font-mono font-semibold">{p.kode_pesanan}</span>
                <span className="text-[var(--goman-text)] text-sm">{p.nama_customer}</span>
                <span className="text-[var(--goman-text-soft)] text-sm">{getJenisLabel(p.jenis)}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full w-fit ${getStatusColor(p.status)}`}>{getStatusLabel(p.status)}</span>
                <span className="text-[var(--goman-text-soft)] text-xs">{formatDate(p.created_at)}</span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
