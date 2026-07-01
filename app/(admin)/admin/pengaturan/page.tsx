'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Settings as SettingsIcon, Phone, Globe, Palette } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function AdminPengaturanPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    createClient().from('settings').select('*').then(({ data }) => {
      if (data) {
        const obj: Record<string, string> = {}
        data.forEach(s => { obj[s.key] = s.value || '' })
        setSettings(obj)
      }
      setFetching(false)
    })
  }, [])

  async function handleSave() {
    setLoading(true)
    const supabase = createClient()
    for (const [key, value] of Object.entries(settings)) {
      await supabase.from('settings').upsert({ key, value }, { onConflict: 'key' })
    }
    toast.success('Pengaturan disimpan')
    setLoading(false)
  }

  if (fetching) return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-48 rounded-xl" />
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  )

  const fields = [
    { key: 'app_name', label: 'Nama Website', icon: Globe, placeholder: 'GOMANRide' },
    { key: 'whatsapp_number', label: 'Nomor WhatsApp', icon: Phone, placeholder: '628123456789' },
  ]

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-black text-[var(--goman-text)]">Pengaturan</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mt-1">Kelola pengaturan umum aplikasi</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-[var(--goman-border)] rounded-2xl p-6 space-y-5">
        {fields.map(({ key, label, icon: Icon, placeholder }) => (
          <div key={key}>
            <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-2 flex items-center gap-1.5">
              <Icon size={12} /> {label}
            </label>
            <input
              value={settings[key] || ''}
              onChange={e => setSettings(p => ({ ...p, [key]: e.target.value }))}
              placeholder={placeholder}
              className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-3 text-[var(--goman-text)] text-sm placeholder:text-[var(--goman-text-soft)] focus:outline-none focus:border-green-500/50"
            />
          </div>
        ))}

        <div>
          <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-2 flex items-center gap-1.5">
            <Palette size={12} /> Tema
          </label>
          <select
            value={settings.theme || 'dark'}
            onChange={e => setSettings(p => ({ ...p, theme: e.target.value }))}
            className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl px-4 py-3 text-[var(--goman-text)] text-sm"
          >
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
        >
          <Save size={16} />
          {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </motion.div>
    </div>
  )
}
