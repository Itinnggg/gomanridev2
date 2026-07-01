import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'GOMANRide - Transportasi, Pesan Makan & Kirim Barang',
  description: 'Layanan transportasi pribadi, pesan makanan, dan pengiriman barang terpercaya di sekitar Anda.',
  manifest: '/manifest.json',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#111',
              border: '1px solid #222',
              color: '#f0f0f0',
            },
          }}
        />
      </body>
    </html>
  )
}
