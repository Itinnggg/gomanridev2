'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Car, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const supabase = createClient()
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password })
    if (error) { toast.error('Email atau password salah'); setLoading(false); return }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', authData.user.id).single()
    if (profile?.role !== 'admin') {
      toast.error('Akun ini tidak memiliki akses admin')
      await supabase.auth.signOut()
      setLoading(false)
      return
    }
    toast.success('Login berhasil!')
    window.location.href = '/admin/dashboard'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--goman-bg)] to-green-50 flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[var(--goman-green-light)] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Car size={28} className="text-[var(--goman-green)]" />
          </div>
          <h1 className="text-2xl font-black text-[var(--goman-text)]">GOMAN<span className="text-[var(--goman-green)]">Ride</span></h1>
          <p className="text-[var(--goman-text-soft)] text-sm mt-1">Login Admin</p>
        </div>

        <div className="glass-card p-6 shadow-lg">
          <h2 className="text-[var(--goman-text)] font-bold text-lg mb-5">Masuk</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...register('email')} type="email" placeholder="admin@email.com"
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-10 pr-4 py-3 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all" />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-[var(--goman-text-soft)] text-xs font-medium mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  className="w-full bg-[var(--goman-bg)] border border-[var(--goman-border)] rounded-xl pl-10 pr-10 py-3 text-[var(--goman-text)] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[var(--goman-green)] focus:bg-white transition-all" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[var(--goman-green)] hover:bg-[var(--goman-green-dark)] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all glow-green">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Masuk'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
