'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ShoppingBag, Store, UtensilsCrossed, Users, Image, Star, Bell, Settings, LogOut, Car, Menu, X } from 'lucide-react'
import { cn } from '@/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/pesanan', icon: ShoppingBag, label: 'Kelola Pesanan' },
  { href: '/admin/restoran', icon: Store, label: 'Kelola Restoran' },
  { href: '/admin/menu', icon: UtensilsCrossed, label: 'Kelola Menu' },
  { href: '/admin/customer', icon: Users, label: 'Kelola Customer' },
  { href: '/admin/banner', icon: Image, label: 'Kelola Banner' },
  { href: '/admin/testimoni', icon: Star, label: 'Kelola Testimoni' },
  { href: '/admin/notifikasi', icon: Bell, label: 'Kelola Notifikasi' },
  { href: '/admin/pengaturan', icon: Settings, label: 'Pengaturan' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await createClient().auth.signOut()
    toast.success('Logout berhasil')
    window.location.href = '/auth/login'
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[var(--goman-border)]">
      <div className="p-5 border-b border-[var(--goman-border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[var(--goman-green-light)] rounded-lg flex items-center justify-center">
            <Car size={16} className="text-[var(--goman-green)]" />
          </div>
          <div>
            <p className="text-[var(--goman-text)] font-black text-sm">GOMANRide</p>
            <p className="text-[var(--goman-text-soft)] text-[10px]">Admin Panel</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href
          return (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-[var(--goman-green-light)] text-[var(--goman-green-dark)] border-r-2 border-[var(--goman-green)]'
                  : 'text-[var(--goman-text-soft)] hover:text-[var(--goman-text)] hover:bg-[var(--goman-bg)]'
              )}>
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-[var(--goman-border)]">
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-all text-sm">
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 z-40">
        <SidebarContent />
      </aside>

      <button onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 w-9 h-9 bg-white border border-[var(--goman-border)] rounded-xl flex items-center justify-center shadow-sm">
        <Menu size={16} className="text-[var(--goman-text)]" />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full z-10">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center z-10">
              <X size={16} className="text-[var(--goman-text-soft)]" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
