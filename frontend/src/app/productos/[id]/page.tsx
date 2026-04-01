'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getProducto } from '@/lib/api'
import { useCarritoStore } from '@/context/CarritoContext'
import type { Producto } from '@/types'

export default function ProductoDetallePage() {
  const params = useParams()
  const router = useRouter()
  const { agregarItem } = useCarritoStore()
  const [producto, setProducto] = useState<Producto | null>(null)
  const [loading, setLoading] = useState(true)
  const [cantidad, setCantidad] = useState(1)

  useEffect(() => {
    async function fetchProducto() {
      try {
        const data = await getProducto(parseInt(params.id as string))
        setProducto(data)
      } catch (error) {
        console.error('Error:', error)
        router.push('/productos')
      } finally {
        setLoading(false)
      }
    }
    fetchProducto()
  }, [params.id, router])

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(parseFloat(price))
  }

  const handleAgregar = () => {
    if (producto) {
      agregarItem(producto, cantidad)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--primary-color)' }}></div>
      </div>
    )
  }

  if (!producto) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">Producto no encontrado</p>
        <Link href="/productos" className="text-blue-600 hover:underline mt-4 inline-block">
          Volver a productos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/productos" className="text-gray-600 hover:text-gray-900 mb-4 inline-block">
        ← Volver a productos
      </Link>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Imagen */}
        <div className="bg-white rounded-lg shadow-sm p-8 flex items-center justify-center">
          {producto.imagen ? (
            <Image
              src={producto.imagen}
              alt={producto.nombre}
              width={400}
              height={400}
              className="object-contain max-h-96"
            />
          ) : (
            <div className="w-64 h-64 flex items-center justify-center text-gray-300">
              <svg className="w-32 h-32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {producto.categoria && (
            <p className="text-sm text-gray-500 uppercase tracking-wide mb-2">
              {typeof producto.categoria === 'object' ? producto.categoria.nombre : ''}
            </p>
          )}
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {producto.nombre}
          </h1>

          {producto.descripcion && (
            <p className="text-gray-600 mb-6">{producto.descripcion}</p>
          )}

          <div className="flex items-baseline gap-4 mb-6">
            <span className="text-4xl font-bold" style={{ color: 'var(--primary-color)' }}>
              {formatPrice(producto.precio_final)}
            </span>
            {producto.en_oferta && (
              <span className="text-xl text-gray-400 line-through">
                {formatPrice(producto.precio)}
              </span>
            )}
          </div>

          {/* Atributos */}
          {Object.keys(producto.atributos || {}).length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Características:</h3>
              <dl className="grid grid-cols-2 gap-2">
                {Object.entries(producto.atributos).map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-sm text-gray-500 capitalize">{key}:</dt>
                    <dd className="font-medium">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">
              Stock disponible: <span className="font-semibold">{producto.stock}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border rounded-lg">
              <button
                onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100"
              >
                -
              </button>
              <span className="px-4 py-2 border-x">{cantidad}</span>
              <button
                onClick={() => setCantidad(Math.min(producto.stock, cantidad + 1))}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={handleAgregar}
            disabled={producto.stock === 0}
            className="w-full py-3 px-6 rounded-lg font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            {producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}
