'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Car, ShoppingBag, Package, Eye, Trash2, MessageCircle, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Pesanan, StatusPesanan } from '@/types'
import { formatDate, getStatusColor, getStatusLabel, buildWhatsAppUrl, formatRupiah } from '@/utils'
import { toast } from 'sonner'
import { cn } from '@/utils'

const STATUS_OPTIONS: StatusPesanan[] = ['menunggu', 'dikonfirmasi', 'diproses', 'selesai', 'dibatalkan']

export default function AdminPesananPage() {
  const [activeTab, setActiveTab] = useState<'ride' | 'food' | 'send'>('ride')
  const [pesanan, setPesanan] = useState<Pesanan[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Pesanan | null>(null)

  async function fetchPesanan() {
    setLoading(true)
    const { data } = await createClient().from('pesanan')
      .select('*')
      .eq('jenis', activeTab)
      .order('created_at', { ascending: false })
    if (data) setPesanan(data)
    setLoading(false)
  }

  useEffect(() => { fetchPesanan() }, [activeTab])

  async function updateStatus(id: string, status: StatusPesanan) {
    await createClient().from('pesanan').update({ status }).eq('id', id)
    setPesanan(p => p.map(o => o.id === id ? { ...o, status } : o))
    if (selected?.id === id) setSelected(p => p ? { ...p, status } : null)
    toast.success('Status diperbarui')
  }

  async function deletePesanan(id: string) {
    if (!confirm('Hapus pesanan ini?')) return
    await createClient().from('pesanan').delete().eq('id', id)
    setPesanan(p => p.filter(o => o.id !== id))
    if (selected?.id === id) setSelected(null)
    toast.success('Pesanan dihapus')
  }

  function contactWA(p: Pesanan) {
    const url = buildWhatsAppUrl(p.nomor_hp, `Halo ${p.nama_customer}, pesanan Anda ${p.kode_pesanan} sedang kami proses.`)
    window.open(url, '_blank')
  }

  const tabs = [
    { id: 'ride' as const, icon: Car, label: 'GOMANRide' },
    { id: 'food' as const, icon: ShoppingBag, label: 'GOMANFood' },
    { id: 'send' as const, icon: Package, label: 'GOMANSend' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Pesanan</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{pesanan.length} pesanan {activeTab}</p>
        </div>
        <button onClick={fetchPesanan} className="w-9 h-9 bg-white border border-[var(--goman-border)] rounded-xl flex items-center justify-center">
          <RefreshCw size={14} className="text-[var(--goman-text-soft)]" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
              activeTab === id ? 'bg-[var(--goman-green)] text-white' : 'bg-white border border-[var(--goman-border)] text-[var(--goman-text-soft)] hover:text-[var(--goman-text)]'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* List */}
        <div className="space-y-3">
          {loading ? (
            [1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)
          ) : pesanan.length === 0 ? (
            <div className="py-12 text-center text-[var(--goman-text-soft)] bg-white border border-[var(--goman-border)] rounded-2xl">Belum ada pesanan</div>
          ) : (
            pesanan.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelected(p)}
                className={`bg-white border rounded-2xl p-4 cursor-pointer transition-all hover:border-green-200 ${selected?.id === p.id ? 'border-green-300' : 'border-[var(--goman-border)]'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[var(--goman-text)] text-xs font-mono font-bold">{p.kode_pesanan}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(p.status)}`}>{getStatusLabel(p.status)}</span>
                </div>
                <p className="text-[var(--goman-text)] text-sm">{p.nama_customer}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-0.5">{p.nomor_hp}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-1">{formatDate(p.created_at)}</p>
              </motion.div>
            ))
          )}
        </div>

        {/* Detail */}
        {selected && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="bg-white border border-[var(--goman-border)] rounded-2xl p-5 h-fit sticky top-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[var(--goman-text)] font-bold">{selected.kode_pesanan}</h3>
              <div className="flex gap-2">
                <button onClick={() => contactWA(selected)} className="w-8 h-8 bg-[var(--goman-green-light)] rounded-lg flex items-center justify-center">
                  <MessageCircle size={14} className="text-[var(--goman-green)]" />
                </button>
                <button onClick={() => deletePesanan(selected.id)} className="w-8 h-8 bg-red-500/15 rounded-lg flex items-center justify-center">
                  <Trash2 size={14} className="text-red-400" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm mb-4">
              {([
                ['Customer', selected.nama_customer],
                ['No. HP', selected.nomor_hp],
                selected.lokasi_jemput && ['Jemput', selected.lokasi_jemput],
                selected.lokasi_tujuan && ['Tujuan', selected.lokasi_tujuan],
                selected.alamat_pengambilan && ['Ambil', selected.alamat_pengambilan],
                selected.alamat_tujuan && ['Kirim ke', selected.alamat_tujuan],
                selected.nama_penerima && ['Penerima', selected.nama_penerima],
                selected.alamat_pengiriman && ['Alamat', selected.alamat_pengiriman],
                selected.catatan && ['Catatan', selected.catatan],
                selected.total_harga > 0 && ['Total', formatRupiah(selected.total_harga)],
              ].filter(Boolean) as [string, string][]).map(([label, value]) => (
                <div key={label as string} className="flex gap-2">
                  <span className="text-[var(--goman-text-soft)] w-20 flex-shrink-0">{label}</span>
                  <span className="text-[var(--goman-text)]">{value as string}</span>
                </div>
              ))}
            </div>

            <div>
              <label className="text-[var(--goman-text-soft)] text-xs mb-2 block">Ubah Status</label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected.id, s)}
                    className={cn(
                      'text-xs px-3 py-1.5 rounded-xl border transition-all',
                      selected.status === s
                        ? getStatusColor(s)
                        : 'bg-[var(--goman-bg)] border-[var(--goman-border)] text-[var(--goman-text-soft)] hover:text-[var(--goman-text)]'
                    )}
                  >
                    {getStatusLabel(s)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
