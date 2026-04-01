import type { Metadata } from 'next'
import './globals.css'
import { Header, Footer } from '@/components'
import { TenantProvider } from '@/context/TenantContext'

export const metadata: Metadata = {
  title: 'Farmacia Online',
  description: 'Tu farmacia de confianza en línea',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-gray-50">
        <TenantProvider>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </TenantProvider>
      </body>
    </html>
  )
}
