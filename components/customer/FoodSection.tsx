'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, ArrowLeft, Plus, Minus, ShoppingCart, Send, User, Phone, MapPin, FileText, Star, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Restoran, Menu, CartItem } from '@/types'
import { formatRupiah, buildFoodWhatsApp } from '@/utils'

type View = 'list' | 'menu' | 'cart'

export default function FoodSection() {
  const [view, setView] = useState<View>('list')
  const [restoran, setRestoran] = useState<Restoran[]>([])
  const [filtered, setFiltered] = useState<Restoran[]>([])
  const [search, setSearch] = useState('')
  const [activeKat, setActiveKat] = useState('Semua')
  const [selectedRestoran, setSelectedRestoran] = useState<Restoran | null>(null)
  const [menus, setMenus] = useState<Menu[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkoutData, setCheckoutData] = useState({ nama: '', nomor_hp: '', alamat: '', catatan: '' })
  const [submitting, setSubmitting] = useState(false)

  const categories = ['Semua', ...Array.from(new Set(restoran.map(r => r.kategori)))]

  useEffect(() => {
    createClient().from('restoran').select('*').eq('aktif', true).then(({ data }) => {
      if (data) { setRestoran(data); setFiltered(data) }
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    let f = restoran
    if (search) f = f.filter(r => r.nama.toLowerCase().includes(search.toLowerCase()))
    if (activeKat !== 'Semua') f = f.filter(r => r.kategori === activeKat)
    setFiltered(f)
  }, [search, activeKat, restoran])

  async function openRestoran(r: Restoran) {
    setSelectedRestoran(r)
    const { data } = await createClient().from('menu').select('*').eq('restoran_id', r.id).eq('tersedia', true)
    if (data) setMenus(data)
    setView('menu')
  }

  function addToCart(menu: Menu) {
    setCart(prev => {
      const existing = prev.find(c => c.menu.id === menu.id)
      if (existing) return prev.map(c => c.menu.id === menu.id ? { ...c, jumlah: c.jumlah + 1 } : c)
      return [...prev, { menu, jumlah: 1 }]
    })
    toast.success(`${menu.nama} ditambahkan`)
  }

  function removeFromCart(menuId: string) {
    setCart(prev => {
      const existing = prev.find(c => c.menu.id === menuId)
      if (existing && existing.jumlah > 1) return prev.map(c => c.menu.id === menuId ? { ...c, jumlah: c.jumlah - 1 } : c)
      return prev.filter(c => c.menu.id !== menuId)
    })
  }

  function getQty(menuId: string) {
    return cart.find(c => c.menu.id === menuId)?.jumlah || 0
  }

  const totalHarga = cart.reduce((sum, c) => sum + c.menu.harga * c.jumlah, 0)

  const inputClass = "w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-2.5 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all"

  async function submitOrder() {
    if (!checkoutData.nama || !checkoutData.nomor_hp || !checkoutData.alamat) {
      toast.error('Lengkapi semua data')
      return
    }
    setSubmitting(true)
    try {
      const supabase = createClient()
      const { data: settings } = await supabase.from('settings').select('key, value')
      const waNumber = settings?.find(s => s.key === 'whatsapp_number')?.value || '628123456789'

      const { data: pesanan } = await supabase.from('pesanan').insert({
        nama_customer: checkoutData.nama,
        nomor_hp: checkoutData.nomor_hp,
        jenis: 'food',
        restoran_id: selectedRestoran?.id,
        alamat_pengiriman: checkoutData.alamat,
        catatan: checkoutData.catatan,
        total_harga: totalHarga,
        status: 'menunggu',
      }).select().single()

      if (pesanan) {
        await supabase.from('item_pesanan').insert(
          cart.map(c => ({
            pesanan_id: pesanan.id,
            menu_id: c.menu.id,
            nama_menu: c.menu.nama,
            harga: c.menu.harga,
            jumlah: c.jumlah,
            subtotal: c.menu.harga * c.jumlah,
          }))
        )
      }

      const waUrl = buildFoodWhatsApp(waNumber, {
        nama: checkoutData.nama,
        nomor_hp: checkoutData.nomor_hp,
        restoran: selectedRestoran?.nama || '',
        items: cart.map(c => ({ nama: c.menu.nama, jumlah: c.jumlah, harga: c.menu.harga })),
        total: totalHarga,
        alamat: checkoutData.alamat,
        catatan: checkoutData.catatan,
      })

      toast.success('Pesanan berhasil! Menuju WhatsApp...')
      setCart([])
      setView('list')
      setTimeout(() => window.open(waUrl, '_blank'), 1000)
    } catch {
      toast.error('Gagal mengirim pesanan')
    } finally {
      setSubmitting(false)
    }
  }

  if (view === 'cart') return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => setView('menu')} className="w-8 h-8 bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-lg flex items-center justify-center">
          <ArrowLeft size={16} className="text-[var(--goman-text)]" />
        </button>
        <h2 className="text-[var(--goman-text)] font-bold">Checkout</h2>
      </div>

      <div className="glass-card p-4 space-y-3">
        <p className="text-[var(--goman-text)] font-semibold text-sm">🏪 {selectedRestoran?.nama}</p>
        {cart.map(c => (
          <div key={c.menu.id} className="flex items-center justify-between py-2 border-b border-[var(--goman-border)]">
            <div>
              <p className="text-[var(--goman-text)] text-sm">{c.menu.nama}</p>
              <p className="text-[var(--goman-text-soft)] text-xs">{formatRupiah(c.menu.harga)} × {c.jumlah}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => removeFromCart(c.menu.id)} className="w-6 h-6 bg-red-50 border border-red-100 rounded-full flex items-center justify-center">
                <Minus size={10} className="text-red-500" />
              </button>
              <span className="text-[var(--goman-text)] text-sm w-4 text-center">{c.jumlah}</span>
              <button onClick={() => addToCart(c.menu)} className="w-6 h-6 bg-[var(--goman-green-light)] border border-green-200 rounded-full flex items-center justify-center">
                <Plus size={10} className="text-[var(--goman-green)]" />
              </button>
            </div>
          </div>
        ))}
        <div className="flex justify-between pt-2">
          <span className="text-[var(--goman-text-soft)] font-medium">Total</span>
          <span className="text-[var(--goman-green-dark)] font-bold">{formatRupiah(totalHarga)}</span>
        </div>
      </div>

      <div className="glass-card p-4 space-y-3">
        <p className="text-[var(--goman-text)] font-semibold text-sm mb-1">Data Pemesan</p>
        {[
          { key: 'nama', icon: User, label: 'Nama', placeholder: 'Nama lengkap', type: 'text' },
          { key: 'nomor_hp', icon: Phone, label: 'Nomor HP', placeholder: '08xxxxxxxxxx', type: 'tel' },
          { key: 'alamat', icon: MapPin, label: 'Alamat Pengiriman', placeholder: 'Alamat lengkap', type: 'text' },
        ].map(({ key, icon: Icon, label, placeholder, type }) => (
          <div key={key}>
            <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">{label}</label>
            <div className="relative">
              <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={type} placeholder={placeholder}
                value={checkoutData[key as keyof typeof checkoutData]}
                onChange={e => setCheckoutData(p => ({ ...p, [key]: e.target.value }))}
                className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-9 pr-3 py-2.5 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all" />
            </div>
          </div>
        ))}
        <div>
          <label className="text-[var(--goman-text-soft)] text-xs mb-1 block">Catatan (opsional)</label>
          <div className="relative">
            <FileText size={14} className="absolute left-3 top-3 text-gray-400" />
            <textarea placeholder="Catatan pesanan..." value={checkoutData.catatan}
              onChange={e => setCheckoutData(p => ({ ...p, catatan: e.target.value }))} rows={2}
              className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-9 pr-3 py-2.5 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-orange-400 transition-all resize-none" />
          </div>
        </div>
      </div>

      <button onClick={submitOrder} disabled={submitting}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all">
        {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send size={16} /> Pesan via WhatsApp</>}
      </button>
    </motion.div>
  )

  if (view === 'menu') return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => setView('list')} className="w-8 h-8 bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-lg flex items-center justify-center">
          <ArrowLeft size={16} className="text-[var(--goman-text)]" />
        </button>
        {selectedRestoran?.foto_url ? (
          <img src={selectedRestoran.foto_url} alt={selectedRestoran.nama} className="w-8 h-8 rounded-lg object-cover" />
        ) : null}
        <h2 className="text-[var(--goman-text)] font-bold flex-1 truncate">{selectedRestoran?.nama}</h2>
        {cart.length > 0 && (
          <button onClick={() => setView('cart')} className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5">
            <ShoppingCart size={14} className="text-orange-500" />
            <span className="text-orange-600 text-xs font-bold">{cart.length} • {formatRupiah(totalHarga)}</span>
          </button>
        )}
      </div>

      {menus.length === 0 ? (
        <div className="text-center py-12 text-[var(--goman-text-soft)]">Belum ada menu tersedia</div>
      ) : (
        <div className="space-y-3">
          {menus.map(menu => {
            const qty = getQty(menu.id)
            return (
              <div key={menu.id} className="glass-card p-4 flex items-center gap-3">
                <div className="w-14 h-14 bg-orange-50 rounded-xl flex-shrink-0 overflow-hidden">
                  {menu.foto_url ? (
                    <img src={menu.foto_url} alt={menu.nama} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><span className="text-2xl">🍽️</span></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--goman-text)] text-sm font-semibold">{menu.nama}</p>
                  {menu.deskripsi && <p className="text-[var(--goman-text-soft)] text-xs mt-0.5 truncate">{menu.deskripsi}</p>}
                  <p className="text-orange-500 text-sm font-bold mt-1">{formatRupiah(menu.harga)}</p>
                </div>
                {qty === 0 ? (
                  <button onClick={() => addToCart(menu)} className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center">
                    <Plus size={16} className="text-white" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeFromCart(menu.id)} className="w-7 h-7 bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-lg flex items-center justify-center">
                      <Minus size={12} className="text-[var(--goman-text)]" />
                    </button>
                    <span className="text-[var(--goman-text)] text-sm font-bold w-4 text-center">{qty}</span>
                    <button onClick={() => addToCart(menu)} className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center">
                      <Plus size={12} className="text-white" />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {cart.length > 0 && (
        <button onClick={() => setView('cart')} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all sticky bottom-4">
          <ShoppingCart size={16} />
          Lihat Keranjang ({cart.length} item) • {formatRupiah(totalHarga)}
        </button>
      )}
    </motion.div>
  )

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari restoran..."
          className="w-full bg-white border border-[var(--goman-border)] rounded-xl pl-10 pr-4 py-3 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] shadow-sm transition-all" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveKat(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              activeKat === cat ? 'bg-orange-500 text-white' : 'bg-white border border-[var(--goman-border)] text-[var(--goman-text-soft)]'
            }`}>
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-[var(--goman-text-soft)]">Tidak ada restoran ditemukan</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => (
            <button key={r.id} onClick={() => openRestoran(r)} className="w-full glass-card p-4 flex items-center gap-3 text-left hover:border-orange-200 hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-orange-50 rounded-xl flex-shrink-0 overflow-hidden">
                {r.foto_url ? (
                  <img src={r.foto_url} alt={r.nama} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><span className="text-2xl">🏪</span></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[var(--goman-text)] font-semibold text-sm">{r.nama}</p>
                <p className="text-[var(--goman-text-soft)] text-xs mt-0.5 truncate">{r.deskripsi}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="flex items-center gap-1 text-amber-500 text-xs"><Star size={10} fill="currentColor" /> {r.rating}</span>
                  <span className="flex items-center gap-1 text-[var(--goman-text-soft)] text-xs"><Clock size={10} /> {r.estimasi_waktu}</span>
                  <span className="text-[var(--goman-text-soft)] text-xs">{r.jarak}</span>
                </div>
              </div>
              <span className="text-orange-500 text-xs bg-orange-50 px-2 py-1 rounded-lg border border-orange-100">{r.kategori}</span>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  )
}
