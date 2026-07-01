'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { Car, Mail, Lock, User, Phone } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  nomor_hp: z.string().min(10, 'Nomor HP tidak valid'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const { error } = await createClient().auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { nama: data.nama, nomor_hp: data.nomor_hp } }
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }
    toast.success('Akun berhasil dibuat! Silakan login.')
    window.location.href = '/auth/login'
  }

  const fields = [
    { name: 'nama' as const, label: 'Nama Lengkap', icon: User, placeholder: 'Nama Anda', type: 'text' },
    { name: 'nomor_hp' as const, label: 'Nomor HP', icon: Phone, placeholder: '08xxxxxxxxxx', type: 'tel' },
    { name: 'email' as const, label: 'Email', icon: Mail, placeholder: 'nama@email.com', type: 'email' },
    { name: 'password' as const, label: 'Password', icon: Lock, placeholder: '••••••••', type: 'password' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-8">
      <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-transparent pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Car size={28} className="text-green-400" />
            <h1 className="text-2xl font-black text-white">GOMAN<span className="text-green-400">Ride</span></h1>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-white font-bold text-lg mb-5">Buat Akun</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {fields.map(({ name, label, icon: Icon, placeholder, type }) => (
              <div key={name}>
                <label className="text-gray-400 text-xs font-medium mb-1.5 block">{label}</label>
                <div className="relative">
                  <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                  <input
                    {...register(name)}
                    type={type}
                    placeholder={placeholder}
                    className="w-full bg-[#1a1a1a] border border-white/8 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-green-500/50 transition-all"
                  />
                </div>
                {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name]?.message}</p>}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold py-3.5 rounded-xl flex items-center justify-center transition-all mt-2"
            >
              {loading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : 'Daftar Sekarang'}
            </button>
          </form>
          <p className="text-center text-gray-500 text-sm mt-4">
            Sudah punya akun?{' '}
            <Link href="/auth/login" className="text-green-400 font-medium">Masuk</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
