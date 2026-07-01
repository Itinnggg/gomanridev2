'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Bell, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Notifikasi, Profile } from '@/types'
import { formatDate } from '@/utils'
import { toast } from 'sonner'

const EMPTY = { customer_id: '', judul: '', pesan: '', tipe: 'info' as const }

export default function AdminNotifikasiPage() {
  const [notifikasi, setNotifikasi] = useState<(Notifikasi & { profiles?: Profile })[]>([])
  const [customers, setCustomers] = useState<Profile[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(EMPTY)
  const [loading, setLoading] = useState(false)

  async function fetchData() {
    const supabase = createClient()
    const [{ data: notifData }, { data: custData }] = await Promise.all([
      supabase.from('notifikasi').select('*, profiles(*)').order('created_at', { ascending: false }).limit(50),
      supabase.from('profiles').select('*').eq('role', 'customer').order('nama'),
    ])
    if (notifData) setNotifikasi(notifData as any)
    if (custData) setCustomers(custData)
  }
  useEffect(() => { fetchData() }, [])

  function openAdd() { setForm({ ...EMPTY, customer_id: customers[0]?.id || '' }); setModal(true) }

  async function handleSave() {
    if (!form.customer_id) { toast.error('Pilih customer'); return }
    setLoading(true)
    await createClient().from('notifikasi').insert(form)
    toast.success('Notifikasi dikirim')
    setModal(false)
    fetchData()
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus notifikasi ini?')) return
    await createClient().from('notifikasi').delete().eq('id', id)
    fetchData()
    toast.success('Notifikasi dihapus')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Notifikasi</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{notifikasi.length} notifikasi terkirim</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white font-bold px-4 py-2.5 rounded-xl transition-all text-sm">
          <Plus size={16} /> Kirim Notifikasi
        </button>
      </div>

      <div className="space-y-3">
        {notifikasi.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="bg-white border border-[var(--goman-border)] rounded-2xl p-4 flex items-start gap-3"
          >
            <div className="w-9 h-9 bg-blue-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bell size={15} className="text-blue-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-[var(--goman-text)] text-sm font-semibold">{n.judul}</p>
                <button onClick={() => handleDelete(n.id)} className="text-red-400">
                  <Trash2 size={13} />
                </button>
              </div>
              <p className="text-[var(--goman-text-soft)] text-xs mt-1">{n.pesan}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-[var(--goman-text-soft)]">
                <User size={10} /> {n.profiles?.nama || 'Unknown'} • {formatDate(n.created_at)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white border border-[var(--goman-border)] rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-[var(--goman-text)] font-bold text-lg mb-4">Kirim Notifikasi</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Customer</label>
                <select value={form.customer_id} onChange={e => setForm((p: any) => ({ ...p, customer_id: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm">
                  {customers.map(c => <option key={c.id} value={c.id}>{c.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Judul</label>
                <input value={form.judul} onChange={e => setForm((p: any) => ({ ...p, judul: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Pesan</label>
                <textarea value={form.pesan} onChange={e => setForm((p: any) => ({ ...p, pesan: e.target.value }))}
                  rows={3} className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm resize-none" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Tipe</label>
                <select value={form.tipe} onChange={e => setForm((p: any) => ({ ...p, tipe: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm">
                  <option value="info">Info</option>
                  <option value="sukses">Sukses</option>
                  <option value="peringatan">Peringatan</option>
                  <option value="konfirmasi">Konfirmasi</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-bg)] text-[var(--goman-text-soft)] text-sm font-medium">Batal</button>
              <button onClick={handleSave} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-green)] text-white text-sm font-bold disabled:opacity-50">
                {loading ? 'Mengirim...' : 'Kirim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
