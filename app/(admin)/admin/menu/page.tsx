'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, UtensilsCrossed, Link as LinkIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Menu, Restoran } from '@/types'
import { formatRupiah } from '@/utils'
import { toast } from 'sonner'

const EMPTY = { nama: '', deskripsi: '', harga: 0, kategori: '', restoran_id: '', foto_url: '', tersedia: true }
const inputClass = "w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all"

export default function AdminMenuPage() {
  const [menu, setMenu] = useState<Menu[]>([])
  const [restoran, setRestoran] = useState<Restoran[]>([])
  const [filterRestoran, setFilterRestoran] = useState('semua')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Menu | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [loading, setLoading] = useState(false)

  async function fetchData() {
    const supabase = createClient()
    const [{ data: menuData }, { data: restoranData }] = await Promise.all([
      supabase.from('menu').select('*, restoran(*)').order('created_at', { ascending: false }),
      supabase.from('restoran').select('*').order('nama'),
    ])
    if (menuData) setMenu(menuData as any)
    if (restoranData) setRestoran(restoranData)
  }
  useEffect(() => { fetchData() }, [])

  const filtered = filterRestoran === 'semua' ? menu : menu.filter(m => m.restoran_id === filterRestoran)

  function openAdd() { setEditing(null); setForm({ ...EMPTY, restoran_id: restoran[0]?.id || '' }); setModal(true) }
  function openEdit(m: Menu) { setEditing(m); setForm(m); setModal(true) }

  async function handleSave() {
    if (!form.restoran_id) { toast.error('Pilih restoran terlebih dahulu'); return }
    if (!form.nama) { toast.error('Nama menu wajib diisi'); return }
    setLoading(true)
    const supabase = createClient()
    const { restoran: _, ...payload } = form
    if (editing) {
      await supabase.from('menu').update(payload).eq('id', editing.id)
      toast.success('Menu diperbarui')
    } else {
      await supabase.from('menu').insert(payload)
      toast.success('Menu ditambahkan')
    }
    setModal(false); fetchData(); setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus menu ini?')) return
    await createClient().from('menu').delete().eq('id', id)
    fetchData(); toast.success('Menu dihapus')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">Kelola Menu</h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">{filtered.length} menu</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] text-white font-bold px-4 py-2.5 rounded-xl transition-all text-sm shadow-sm">
          <Plus size={16} /> Tambah Menu
        </button>
      </div>

      <select value={filterRestoran} onChange={e => setFilterRestoran(e.target.value)}
        className="bg-white border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm shadow-sm">
        <option value="semua">Semua Restoran</option>
        {restoran.map(r => <option key={r.id} value={r.id}>{r.nama}</option>)}
      </select>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((m, i) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="glass-card p-4">
            <div className="flex items-start gap-3 mb-2">
              <div className="w-14 h-14 bg-orange-50 rounded-xl flex-shrink-0 overflow-hidden border border-orange-100">
                {m.foto_url ? (
                  <img src={m.foto_url} alt={m.nama} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><UtensilsCrossed size={18} className="text-orange-400" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[var(--goman-text)] font-bold text-sm truncate">{m.nama}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-0.5 truncate">{m.restoran?.nama}</p>
                <p className="text-orange-500 font-bold text-sm mt-1">{formatRupiah(m.harga)}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => openEdit(m)} className="w-7 h-7 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-colors">
                  <Edit size={12} className="text-blue-500" />
                </button>
                <button onClick={() => handleDelete(m.id)} className="w-7 h-7 bg-red-50 border border-red-100 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors">
                  <Trash2 size={12} className="text-red-500" />
                </button>
              </div>
            </div>
            <div className="flex gap-2">
              {m.kategori && <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-lg border border-orange-100">{m.kategori}</span>}
              <span className={`text-xs px-2 py-0.5 rounded-lg border ${m.tersedia ? 'bg-[var(--goman-green-light)] text-[var(--goman-green-dark)] border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                {m.tersedia ? 'Tersedia' : 'Habis'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white border border-[var(--goman-border)] rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-xl">
            <h3 className="text-[var(--goman-text)] font-bold text-lg mb-5">{editing ? 'Edit Menu' : 'Tambah Menu'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Restoran *</label>
                <select value={form.restoran_id} onChange={e => setForm((p: any) => ({ ...p, restoran_id: e.target.value }))} className={inputClass}>
                  <option value="">-- Pilih Restoran --</option>
                  {restoran.map(r => <option key={r.id} value={r.id}>{r.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Nama Menu *</label>
                <input value={form.nama} onChange={e => setForm((p: any) => ({ ...p, nama: e.target.value }))} placeholder="Nama menu" className={inputClass} />
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block flex items-center gap-1">
                  <LinkIcon size={11} /> URL Foto Menu
                </label>
                <input value={form.foto_url || ''} onChange={e => setForm((p: any) => ({ ...p, foto_url: e.target.value }))}
                  placeholder="https://contoh.com/foto-menu.jpg" className={inputClass} />
                {form.foto_url && (
                  <div className="mt-2 w-16 h-16 rounded-xl overflow-hidden border border-[var(--goman-border)]">
                    <img src={form.foto_url} alt="Preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = '' }} />
                  </div>
                )}
              </div>
              <div>
                <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Deskripsi</label>
                <textarea value={form.deskripsi || ''} onChange={e => setForm((p: any) => ({ ...p, deskripsi: e.target.value }))}
                  rows={2} placeholder="Deskripsi singkat..." className={inputClass + ' resize-none'} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Harga (Rp) *</label>
                  <input type="number" value={form.harga} onChange={e => setForm((p: any) => ({ ...p, harga: Number(e.target.value) }))} className={inputClass} />
                </div>
                <div>
                  <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Kategori</label>
                  <input value={form.kategori || ''} onChange={e => setForm((p: any) => ({ ...p, kategori: e.target.value }))} placeholder="Ayam, Nasi..." className={inputClass} />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.tersedia} onChange={e => setForm((p: any) => ({ ...p, tersedia: e.target.checked }))} className="accent-green-600 w-4 h-4" />
                <span className="text-[var(--goman-text-soft)] text-sm">Menu tersedia</span>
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
