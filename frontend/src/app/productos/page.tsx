'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getProductos, getCategorias } from '@/lib/api'
import { ProductoCard } from '@/components'
import type { Producto, Categoria } from '@/types'

export default function ProductosPage() {
  const searchParams = useSearchParams()
  const categoriaId = searchParams.get('categoria')
  const busqueda = searchParams.get('search')
  
  const [productos, setProductos] = useState<Producto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<string>(categoriaId || '')

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        const [prodData, catData] = await Promise.all([
          getProductos({ categoria: filtro ? parseInt(filtro) : undefined, search: busqueda || undefined }),
          getCategorias()
        ])
        setProductos(prodData.results || [])
        setCategorias(catData)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [filtro, busqueda])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Nuestros Productos</h1>
      
      {/* Filtros */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFiltro('')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              filtro === '' 
                ? 'text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            style={filtro === '' ? { backgroundColor: 'var(--primary-color)' } : {}}
          >
            Todos
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFiltro(cat.id.toString())}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filtro === cat.id.toString()
                  ? 'text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              style={filtro === cat.id.toString() ? { backgroundColor: 'var(--primary-color)' } : {}}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      {/* Productos */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--primary-color)' }}></div>
        </div>
      ) : productos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No hay productos disponibles.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {productos.map((producto) => (
            <ProductoCard key={producto.id} producto={producto} />
          ))}
        </div>
      )}
    </div>
  )
}
