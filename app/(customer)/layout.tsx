import BottomNav from '@/components/layout/BottomNav'

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--goman-bg)]">
      <main className="pb-24 max-w-md mx-auto relative">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
