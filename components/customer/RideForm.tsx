'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { MapPin, Navigation, User, Phone, FileText, Send } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { buildRideWhatsApp } from '@/utils'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  nomor_hp: z.string().min(10, 'Nomor HP tidak valid').max(15),
  lokasi_jemput: z.string().min(3, 'Masukkan lokasi penjemputan'),
  lokasi_tujuan: z.string().min(3, 'Masukkan lokasi tujuan'),
  catatan: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function RideForm() {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: settings } = await supabase.from('settings').select('key, value')

      const waNumber = settings?.find(s => s.key === 'whatsapp_number')?.value || '628123456789'
      const waUrl = buildRideWhatsApp(waNumber, data)

      await supabase.from('pesanan').insert({
        nama_customer: data.nama,
        nomor_hp: data.nomor_hp,
        jenis: 'ride',
        lokasi_jemput: data.lokasi_jemput,
        lokasi_tujuan: data.lokasi_tujuan,
        catatan: data.catatan,
        status: 'menunggu',
      })

      toast.success('Pesanan berhasil! Anda akan diarahkan ke WhatsApp.')
      reset()
      setTimeout(() => window.open(waUrl, '_blank'), 1000)
    } catch (error) {
      toast.error('Gagal mengirim pesanan. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'nama' as const, label: 'Nama Lengkap', icon: User, placeholder: 'Masukkan nama Anda', type: 'text' },
    { name: 'nomor_hp' as const, label: 'Nomor HP', icon: Phone, placeholder: '08xxxxxxxxxx', type: 'tel' },
    { name: 'lokasi_jemput' as const, label: 'Lokasi Jemput', icon: MapPin, placeholder: 'Alamat penjemputan', type: 'text' },
    { name: 'lokasi_tujuan' as const, label: 'Lokasi Tujuan', icon: Navigation, placeholder: 'Alamat tujuan Anda', type: 'text' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-[var(--goman-green-light)] rounded-lg flex items-center justify-center">
            <span className="text-base">🚗</span>
          </div>
          <div>
            <p className="text-[var(--goman-text)] font-bold text-sm">GOMANRide</p>
            <p className="text-[var(--goman-text-soft)] text-xs">Antar jemput ke mana saja</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {fields.map(({ name, label, icon: Icon, placeholder, type }) => (
            <div key={name}>
              <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">{label}</label>
              <div className="relative">
                <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register(name)}
                  type={type}
                  placeholder={placeholder}
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-10 pr-4 py-3 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all"
                />
              </div>
              {errors[name] && (
                <p className="text-red-500 text-xs mt-1">{errors[name]?.message}</p>
              )}
            </div>
          ))}

          <div>
            <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Catatan (opsional)</label>
            <div className="relative">
              <FileText size={15} className="absolute left-3.5 top-3.5 text-gray-400" />
              <textarea
                {...register('catatan')}
                placeholder="Catatan untuk driver..."
                rows={3}
                className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-10 pr-4 py-3 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] transition-all resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={16} />
                Pesan Sekarang via WhatsApp
              </>
            )}
          </button>
        </form>
      </div>

      <div className="text-center text-[var(--goman-text-soft)] text-xs pb-2">
        Pembayaran dilakukan setelah pesanan dikonfirmasi driver
      </div>
    </motion.div>
  )
}
