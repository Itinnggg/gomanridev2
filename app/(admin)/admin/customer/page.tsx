'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Phone, ShoppingBag, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Pesanan } from '@/types'
import { formatDate, getJenisLabel, getStatusColor, getStatusLabel, buildWhatsAppUrl } from '@/utils'

interface CustomerSummary {
  nama: string
  nomor_hp: string
  total_pesanan: number
  pesanan_terakhir: string
}

export default function AdminCustomerPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([])
  const [selected, setSelected] = useState<CustomerSummary | null>(null)
  const [riwayat, setRiwayat] = useState<Pesanan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    createClient().from('pesanan').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      if (data) {
        const map = new Map<string, CustomerSummary>()
        data.forEach((p: Pesanan) => {
          const existing = map.get(p.nomor_hp)
          if (existing) {
            existing.total_pesanan += 1
          } else {
            map.set(p.nomor_hp, {
              nama: p.nama_customer,
              nomor_hp: p.nomor_hp,
              total_pesanan: 1,
              pesanan_terakhir: p.created_at,
            })
          }
        })
        setCustomers(Array.from(map.values()))
      }
      setLoading(false)
    })
  }, [])

  async function openCustomer(c: CustomerSummary) {
    setSelected(c)
    const { data } = await createClient().from('pesanan').select('*').eq('nomor_hp', c.nomor_hp).order('created_at', { ascending: false })
    if (data) setRiwayat(data)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Customer</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mt-1">{customers.length} pelanggan tercatat dari riwayat pesanan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          {loading ? (
            [1,2,3].map(i => <div key={i} className="skeleton h-16 rounded-2xl" />)
          ) : customers.length === 0 ? (
            <div className="py-12 text-center text-[var(--goman-text-soft)] bg-white border border-[var(--goman-border)] rounded-2xl">Belum ada customer</div>
          ) : (
            customers.map((c, i) => (
              <motion.div key={c.nomor_hp} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => openCustomer(c)}
                className={`bg-white border rounded-2xl p-4 flex items-center gap-3 cursor-pointer transition-all hover:border-green-200 ${selected?.nomor_hp === c.nomor_hp ? 'border-green-300' : 'border-[var(--goman-border)]'}`}
              >
                <div className="w-10 h-10 bg-[var(--goman-green-light)] rounded-xl flex items-center justify-center">
                  <Users size={16} className="text-[var(--goman-green)]" />
                </div>
                <div className="flex-1">
                  <p className="text-[var(--goman-text)] font-semibold text-sm">{c.nama}</p>
                  <p className="text-[var(--goman-text-soft)] text-xs flex items-center gap-1 mt-0.5">
                    <Phone size={10} /> {c.nomor_hp}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[var(--goman-green)] text-xs font-bold">{c.total_pesanan}x</p>
                  <p className="text-[var(--goman-text-soft)] text-[10px]">pesanan</p>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {selected && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white border border-[var(--goman-border)] rounded-2xl p-5 h-fit sticky top-4">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[var(--goman-text)] font-bold">{selected.nama}</h3>
              <a href={buildWhatsAppUrl(selected.nomor_hp, `Halo ${selected.nama},`)} target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 bg-[var(--goman-green-light)] rounded-lg flex items-center justify-center">
                <MessageCircle size={14} className="text-[var(--goman-green)]" />
              </a>
            </div>
            <p className="text-[var(--goman-text-soft)] text-sm mb-4">{selected.nomor_hp}</p>
            <p className="text-[var(--goman-text-soft)] text-xs mb-3 flex items-center gap-1.5">
              <ShoppingBag size={12} /> Riwayat Order ({riwayat.length})
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {riwayat.map(p => (
                <div key={p.id} className="bg-[var(--goman-bg)] rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[var(--goman-text)] text-xs font-mono">{p.kode_pesanan}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${getStatusColor(p.status)}`}>{getStatusLabel(p.status)}</span>
                  </div>
                  <p className="text-[var(--goman-text-soft)] text-xs">{getJenisLabel(p.jenis)}</p>
                  <p className="text-[var(--goman-text-soft)] text-[10px] mt-1">{formatDate(p.created_at)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
