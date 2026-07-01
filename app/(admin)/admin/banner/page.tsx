'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Banner } from '@/types'
import { toast } from 'sonner'

const EMPTY = { judul: '', deskripsi: '', urutan: 0, aktif: true }

export default function AdminBannerPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Banner | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [loading, setLoading] = useState(false)

  async function fetchData() {
    const { data } = await createClient().from('banners').select('*').order('urutan')
    if (data) setBanners(data)
  }
  useEffect(() => { fetchData() }, [])

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(b: Banner) { setEditing(b); setForm(b); setModal(true) }

  async function handleSave() {
    setLoading(true)
    const supabase = createClient()
    if (editing) {
      await supabase.from('banners').update(form).eq('id', editing.id)
      toast.success('Banner diperbarui')
    } else {
      await supabase.from('banners').insert(form)
      toast.success('Banner ditambahkan')
    }
    setModal(false)
    fetchData()
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus banner ini?')) return
    await createClient().from('banners').delete().eq('id', id)
    fetchData()
    toast.success('Banner dihapus')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Banner</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{banners.length} banner</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white font-bold px-4 py-2.5 rounded-xl transition-all text-sm">
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="space-y-3">
        {banners.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white border border-[var(--goman-border)] rounded-2xl p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-[var(--goman-green-light)] rounded-xl flex items-center justify-center flex-shrink-0">
              <ImageIcon size={18} className="text-[var(--goman-green)]" />
            </div>
            <div className="flex-1">
              <p className="text-[var(--goman-text)] font-semibold text-sm">{b.judul}</p>
              <p className="text-[var(--goman-text-soft)] text-xs mt-0.5">{b.deskripsi}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-lg ${b.aktif ? 'bg-[var(--goman-green-light)] text-[var(--goman-green)]' : 'bg-gray-800 text-[var(--goman-text-soft)]'}`}>
              {b.aktif ? 'Aktif' : 'Nonaktif'}
            </span>
            <div className="flex gap-2">
              <button onClick={() => openEdit(b)} className="w-7 h-7 bg-blue-500/15 rounded-lg flex items-center justify-center">
                <Edit size={12} className="text-blue-400" />
              </button>
              <button onClick={() => handleDelete(b.id)} className="w-7 h-7 bg-red-500/15 rounded-lg flex items-center justify-center">
                <Trash2 size={12} className="text-red-400" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white border border-[var(--goman-border)] rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-[var(--goman-text)] font-bold text-lg mb-4">{editing ? 'Edit Banner' : 'Tambah Banner'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Judul</label>
                <input value={form.judul} onChange={e => setForm((p: any) => ({ ...p, judul: e.target.value }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Deskripsi</label>
                <textarea value={form.deskripsi || ''} onChange={e => setForm((p: any) => ({ ...p, deskripsi: e.target.value }))}
                  rows={2} className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm resize-none" />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Urutan</label>
                <input type="number" value={form.urutan} onChange={e => setForm((p: any) => ({ ...p, urutan: Number(e.target.value) }))}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm" />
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
