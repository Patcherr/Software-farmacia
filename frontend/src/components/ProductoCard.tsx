'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { Producto } from '@/types'
import { useCarritoStore } from '@/context/CarritoContext'

interface ProductoCardProps {
  producto: Producto
}

export function ProductoCard({ producto }: ProductoCardProps) {
  const { agregarItem } = useCarritoStore()

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(parseFloat(price))
  }

  const handleAgregar = (e: React.MouseEvent) => {
    e.preventDefault()
    agregarItem(producto)
  }

  return (
    <Link href={`/productos/${producto.id}`} className="group">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md border border-gray-100">
        <div className="relative h-48 bg-gray-100">
          {producto.imagen ? (
            <Image
              src={producto.imagen}
              alt={producto.nombre}
              fill
              className="object-contain p-4"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          
          {producto.en_oferta && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              OFERTA
            </span>
          )}

          {producto.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white text-gray-700 font-semibold px-3 py-1 rounded">
                Sin stock
              </span>
            </div>
          )}
        </div>

        <div className="p-4">
          {producto.categoria_nombre && (
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              {producto.categoria_nombre}
            </p>
          )}
          
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 min-h-[3rem]">
            {producto.nombre}
          </h3>

          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-xl font-bold" style={{ color: 'var(--primary-color)' }}>
              {formatPrice(producto.precio_final)}
            </span>
            {producto.en_oferta && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(producto.precio)}
              </span>
            )}
          </div>

          <button
            onClick={handleAgregar}
            disabled={producto.stock === 0}
            className="w-full py-2 px-4 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-white"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            {producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </Link>
  )
}
