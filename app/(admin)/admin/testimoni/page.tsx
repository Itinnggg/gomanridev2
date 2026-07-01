'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Testimoni } from '@/types'
import { toast } from 'sonner'

const EMPTY = { nama: '', rating: 5, komentar: '', layanan: 'ride' as const, aktif: true }

export default function AdminTestimoniPage() {
  const [testimoni, setTestimoni] = useState<Testimoni[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Testimoni | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [loading, setLoading] = useState(false)

  async function fetchData() {
    const { data } = await createClient().from('testimoni').select('*').order('created_at', { ascending: false })
    if (data) setTestimoni(data)
  }
  useEffect(() => { fetchData() }, [])

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(t: Testimoni) { setEditing(t); setForm(t); setModal(true) }

  async function handleSave() {
    setLoading(true)
    const supabase = createClient()
    if (editing) {
      await supabase.from('testimoni').update(form).eq('id', editing.id)
      toast.success('Testimoni diperbarui')
    } else {
      await supabase.from('testimoni').insert(form)
      toast.success('Testimoni ditambahkan')
    }
    setModal(false)
    fetchData()
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus testimoni ini?')) return
    await createClient().from('testimoni').delete().eq('id', id)
    fetchData()
    toast.success('Testimoni dihapus')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Testimoni</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{testimoni.length} testimoni</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white font-bold px-4 py-2.5 rounded-xl transition-all text-sm">
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {testimoni.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white border border-[var(--goman-border)] rounded-2xl p-4"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[var(--goman-green-light)] rounded-full flex items-center justify-center">
                  <span className="text-[var(--goman-green)] font-bold text-xs">{t.nama[0]}</span>
                </div>
                <div>
                  <p className="text-[var(--goman-text)] text-sm font-semibold">{t.nama}</p>
                  <div className="flex">
                    {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={9} className="text-yellow-400 fill-yellow-400" />)}
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => openEdit(t)} className="w-6 h-6 bg-blue-500/15 rounded-lg flex items-center justify-center">
                  <Edit size={10} className="text-blue-400" />
                </button>
                <button onClick={() => handleDelete(t.id)} className="w-6 h-6 bg-red-500/15 rounded-lg flex items-center justify-center">
                  <Trash2 size={10} className="text-red-400" />
                </button>
              </div>
            </div>
            <p className="text-[var(--goman-text-soft)] text-xs italic">"{t.komentar}"</p>
            <span className="text-[10px] text-[var(--goman-text-soft)] bg-gray-800 px-2 py-0.5 rounded-full mt-2 inline-block">{t.layanan}</span>
          </motion.div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white border border-[var(--goman-border)] rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-[var(--goman-text)] font-bold text-lg mb-4">{editing ? 'Edit Testimoni' : 'Tambah Testimoni'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Nama</label>
                <input value={form.nama} onChange={e => setForm((p: any) => ({ ...p, nama: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Komentar</label>
                <textarea value={form.komentar} onChange={e => setForm((p: any) => ({ ...p, komentar: e.target.value }))}
                  rows={3} className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm resize-none" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Rating</label>
                <select value={form.rating} onChange={e => setForm((p: any) => ({ ...p, rating: Number(e.target.value) }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm">
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} bintang</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Layanan</label>
                <select value={form.layanan} onChange={e => setForm((p: any) => ({ ...p, layanan: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm">
                  <option value="ride">GOMANRide</option>
                  <option value="food">GOMANFood</option>
                  <option value="send">GOMANSend</option>
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.aktif} onChange={e => setForm((p: any) => ({ ...p, aktif: e.target.checked }))} className="accent-green-500" />
                <span className="text-[var(--goman-text-soft)] text-sm">Aktif</span>
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-bg)] text-[var(--goman-text-soft)] text-sm font-medium">Batal</button>
              <button onClick={handleSave} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-green)] text-white text-sm font-bold disabled:opacity-50">
                {loading ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
