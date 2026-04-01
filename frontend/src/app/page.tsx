'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getCatalogo } from '@/lib/api'
import { ProductoCard } from '@/components'
import { useTenant } from '@/context/TenantContext'
import type { Producto } from '@/types'

interface CatalogoItem {
  categoria: any
  productos: Producto[]
}

export default function HomePage() {
  const { tenant, loading } = useTenant()
  const [catalogo, setCatalogo] = useState<CatalogoItem[]>([])
  const [loadingProductos, setLoadingProductos] = useState(true)

  useEffect(() => {
    async function fetchCatalogo() {
      try {
        const data = await getCatalogo()
        setCatalogo(data)
      } catch (error) {
        console.error('Error al cargar catálogo:', error)
      } finally {
        setLoadingProductos(false)
      }
    }
    fetchCatalogo()
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-teal-600 to-teal-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {!loading && (tenant.tenant_nombre || 'Tu Farmacia Online')}
            </h1>
            <p className="text-xl text-teal-100 mb-8">
              Encuentra los mejores productos de perfumería y medicamentos con entrega o reserva en sucursal.
            </p>
            <Link 
              href="/productos"
              className="inline-block bg-white text-teal-700 font-semibold px-8 py-3 rounded-lg hover:bg-teal-50 transition"
            >
              Ver productos
            </Link>
          </div>
        </div>
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </section>

      {/* Categorías y Productos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loadingProductos ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--primary-color)' }}></div>
          </div>
        ) : catalogo.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No hay productos disponibles aún.</p>
          </div>
        ) : (
          catalogo.map((item) => (
            <div key={item.categoria.id} className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {item.categoria.nombre}
                </h2>
                <Link 
                  href={`/productos?categoria=${item.categoria.id}`}
                  className="text-sm font-medium hover:underline"
                  style={{ color: 'var(--primary-color)' }}
                >
                  Ver todos →
                </Link>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {item.productos.slice(0, 4).map((producto) => (
                  <ProductoCard key={producto.id} producto={producto} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      {/* Info adicional */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-color)' }}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Reserva en Sucursal</h3>
              <p className="text-gray-600">Reservá tu producto y retiralo en la farmacia más cercana.</p>
            </div>
            
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-color)' }}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Productos 100% Originales</h3>
              <p className="text-gray-600">Garantizamos la autenticidad de todos nuestros productos.</p>
            </div>
            
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-color)' }}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Atención Personalizada</h3>
              <p className="text-gray-600">Consultá con nuestros farmacéuticos de forma online.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
