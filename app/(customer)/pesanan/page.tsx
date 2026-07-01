'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Car, ShoppingBag, Package } from 'lucide-react'
import { cn } from '@/utils'
import RideForm from '@/components/customer/RideForm'
import FoodSection from '@/components/customer/FoodSection'
import SendForm from '@/components/customer/SendForm'

function PesananContent() {
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab') || 'ride'
  const [activeTab, setActiveTab] = useState(tabParam)

  useEffect(() => {
    setActiveTab(tabParam)
  }, [tabParam])

  const tabs = [
    { id: 'ride', label: 'GOMANRide', icon: Car },
    { id: 'food', label: 'GOMANFood', icon: ShoppingBag },
    { id: 'send', label: 'GOMANSend', icon: Package },
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-2xl font-black text-[var(--goman-text)]">Pesan</h1>
        <p className="text-[var(--goman-text-soft)] text-sm mt-1">Pilih layanan yang kamu butuhkan</p>
      </div>

      {/* Tabs */}
      <div className="flex mx-4 mb-6 bg-white rounded-2xl p-1 border border-[var(--goman-border)] shadow-sm">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold',
              activeTab === id
                ? 'bg-[var(--goman-green)] text-white'
                : 'text-[var(--goman-text-soft)] hover:text-[var(--goman-text)]'
            )}
          >
            <Icon size={16} />
            <span className="hidden sm:block">{label}</span>
            <span className="sm:hidden">{id === 'ride' ? 'Ride' : id === 'food' ? 'Food' : 'Send'}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-4">
        {activeTab === 'ride' && <RideForm />}
        {activeTab === 'food' && <FoodSection />}
        {activeTab === 'send' && <SendForm />}
      </div>
    </div>
  )
}

export default function PesananPage() {
  return (
    <Suspense>
      <PesananContent />
    </Suspense>
  )
}
