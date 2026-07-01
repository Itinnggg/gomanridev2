'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Store, Link as LinkIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Restoran } from '@/types'
import { toast } from 'sonner'

const EMPTY = { nama: '', deskripsi: '', kategori: '', jarak: '', estimasi_waktu: '', min_pesanan: 0, foto_url: '', aktif: true }

const inputClass = "w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all"

export default function AdminRestoranPage() {
  const [restoran, setRestoran] = useState<Restoran[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Restoran | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [loading, setLoading] = useState(false)

  async function fetchData() {
    const { data } = await createClient().from('restoran').select('*').order('created_at', { ascending: false })
    if (data) setRestoran(data)
  }
  useEffect(() => { fetchData() }, [])

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(r: Restoran) { setEditing(r); setForm(r); setModal(true) }

  async function handleSave() {
    if (!form.nama) { toast.error('Nama restoran wajib diisi'); return }
    setLoading(true)
    const supabase = createClient()
    if (editing) {
      await supabase.from('restoran').update(form).eq('id', editing.id)
      toast.success('Restoran diperbarui')
    } else {
      await supabase.from('restoran').insert(form)
      toast.success('Restoran ditambahkan')
    }
    setModal(false); fetchData(); setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus restoran ini?')) return
    await createClient().from('restoran').delete().eq('id', id)
    fetchData(); toast.success('Restoran dihapus')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Restoran</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{restoran.length} restoran terdaftar</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white font-bold px-4 py-2.5 rounded-xl transition-all text-sm shadow-sm">
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {restoran.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 bg-orange-50 rounded-xl flex-shrink-0 overflow-hidden border border-orange-100">
                {r.foto_url ? (
                  <img src={r.foto_url} alt={r.nama} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Store size={20} className="text-orange-400" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[var(--goman-text)] font-bold text-sm truncate">{r.nama}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-0.5 line-clamp-2">{r.deskripsi}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => openEdit(r)} className="w-7 h-7 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-colors">
                  <Edit size={12} className="text-blue-500" />
                </button>
                <button onClick={() => handleDelete(r.id)} className="w-7 h-7 bg-red-50 border border-red-100 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors">
                  <Trash2 size={12} className="text-red-500" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-lg border border-orange-100">{r.kategori}</span>
              <span className={`text-xs px-2 py-0.5 rounded-lg border ${r.aktif ? 'bg-[var(--goman-green-light)] text-[var(--goman-green-dark)] border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                {r.aktif ? 'Aktif' : 'Nonaktif'}
              </span>
              {r.jarak && <span className="text-xs text-[var(--goman-text-soft)]">{r.jarak}</span>}
            </div>
          </motion.div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white border border-[var(--goman-border)] rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-xl">
            <h3 className="text-[var(--goman-text)] font-bold text-lg mb-5">{editing ? 'Edit Restoran' : 'Tambah Restoran'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Nama Restoran *</label>
                <input value={form.nama} onChange={e => setForm((p: any) => ({ ...p, nama: e.target.value }))} placeholder="Nama restoran" className={inputClass} />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block flex items-center gap-1">
                  <LinkIcon size={11} /> URL Logo / Foto Restoran
                </label>
                <input value={form.foto_url || ''} onChange={e => setForm((p: any) => ({ ...p, foto_url: e.target.value }))}
                  placeholder="https://contoh.com/gambar.jpg" className={inputClass} />
                {form.foto_url && (
                  <div className="mt-2 w-16 h-16 rounded-xl overflow-hidden border border-[var(--goman-border)]">
                    <img src={form.foto_url} alt="Preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = '' }} />
                  </div>
                )}
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Kategori</label>
                <input value={form.kategori} onChange={e => setForm((p: any) => ({ ...p, kategori: e.target.value }))} placeholder="Seafood, Nasi, Ayam..." className={inputClass} />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Deskripsi</label>
                <textarea value={form.deskripsi || ''} onChange={e => setForm((p: any) => ({ ...p, deskripsi: e.target.value }))}
                  rows={3} placeholder="Deskripsi singkat restoran..." className={inputClass + ' resize-none'} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Jarak</label>
                  <input value={form.jarak || ''} onChange={e => setForm((p: any) => ({ ...p, jarak: e.target.value }))} placeholder="1.5 km" className={inputClass} />
                </div>
                <div>
                  <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Estimasi Waktu</label>
                  <input value={form.estimasi_waktu || ''} onChange={e => setForm((p: any) => ({ ...p, estimasi_waktu: e.target.value }))} placeholder="20 menit" className={inputClass} />
                </div>
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Min. Pesanan (Rp)</label>
                <input type="number" value={form.min_pesanan || 0} onChange={e => setForm((p: any) => ({ ...p, min_pesanan: Number(e.target.value) }))} className={inputClass} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.aktif} onChange={e => setForm((p: any) => ({ ...p, aktif: e.target.checked }))} className="accent-green-600 w-4 h-4" />
                <span className="text-[var(--goman-text-soft)] text-sm">Restoran aktif</span>
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-bg)] border border-[var(--goman-border)] text-[var(--goman-text-soft)] text-sm font-medium hover:bg-gray-100 transition-colors">Batal</button>
              <button onClick={handleSave} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white text-sm font-bold disabled:opacity-50 transition-colors">
                {loading ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
