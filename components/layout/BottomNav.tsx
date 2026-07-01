'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ShoppingBag, Bell, Info } from 'lucide-react'
import { cn } from '@/utils'

const navItems = [
  { href: '/beranda', icon: Home, label: 'Beranda' },
  { href: '/pesanan', icon: ShoppingBag, label: 'Pesan' },
  { href: '/notifikasi', icon: Bell, label: 'Notifikasi' },
  { href: '/profile', icon: Info, label: 'Info' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
      <div className="glass-card rounded-none rounded-t-2xl border-t border-[var(--goman-border)] px-2 py-2 shadow-[0_-4px_20px_rgba(22,163,74,0.06)]">
        <div className="flex items-center justify-around">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                  isActive
                    ? 'text-[var(--goman-green-dark)]'
                    : 'text-[var(--goman-text-soft)] hover:text-[var(--goman-text)]'
                )}
              >
                <div className={cn(
                  'relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200',
                  isActive && 'bg-[var(--goman-green-light)]'
                )}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                  {isActive && (
                    <span className="absolute -bottom-1 w-1 h-1 bg-[var(--goman-green)] rounded-full" />
                  )}
                </div>
                <span className={cn(
                  'text-[10px] font-medium transition-all',
                  isActive ? 'text-[var(--goman-green-dark)]' : 'text-[var(--goman-text-soft)]'
                )}>
                  {label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
