'use client'

import Link from 'next/link'
import { useTenant } from '@/context/TenantContext'
import { useCarritoStore } from '@/context/CarritoContext'

export function Header() {
  const { tenant, loading } = useTenant()
  const { cantidadTotal } = useCarritoStore()
  const itemsCount = cantidadTotal()

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            {tenant.tenant_logo && (
              <img 
                src={tenant.tenant_logo} 
                alt={tenant.tenant_nombre || 'Farmacia'} 
                className="h-10 w-10 object-contain"
              />
            )}
            <Link href="/" className="flex flex-col">
              <span className="text-xl font-bold" style={{ color: 'var(--primary-color)' }}>
                {loading ? 'Cargando...' : (tenant.tenant_nombre || 'Farmacia')}
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-600 hover:text-primary transition">
              Inicio
            </Link>
            <Link href="/productos" className="text-gray-600 hover:text-primary transition">
              Productos
            </Link>
            <Link href="/carrito" className="relative text-gray-600 hover:text-primary transition">
              Carrito
              {itemsCount > 0 && (
                <span 
                  className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  {itemsCount}
                </span>
              )}
            </Link>
          </nav>

          <Link 
            href="/carrito" 
            className="md:hidden relative p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {itemsCount > 0 && (
              <span 
                className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                {itemsCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
