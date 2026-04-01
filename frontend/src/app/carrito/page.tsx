'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCarritoStore } from '@/context/CarritoContext'
import { useTenant } from '@/context/TenantContext'
import { getSucursales, crearReserva } from '@/lib/api'

interface Sucursal {
  id: number
  nombre: string
  direccion: string
  telefono: string
  horarios: string
}

interface ReservaResponse {
  id: number
  sucursal_nombre: string
  total: string
  estado: string
}

export default function CarritoPage() {
  const { tenant } = useTenant()
  const { items, actualizarCantidad, quitarItem, limpiarCarrito, total, cantidadTotal } = useCarritoStore()
  const [mostrarCheckout, setMostrarCheckout] = useState(false)
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState<number | null>(null)
  const [loadingSucursales, setLoadingSucursales] = useState(true)
  const [loadingReserva, setLoadingReserva] = useState(false)
  const [reservaData, setReservaData] = useState<ReservaResponse | null>(null)
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    email: '',
    observaciones: ''
  })

  useEffect(() => {
    async function fetchSucursales() {
      try {
        const data = await getSucursales()
        setSucursales(data)
        if (data.length > 0) {
          setSucursalSeleccionada(data[0].id)
        }
      } catch (error) {
        console.error('Error al cargar sucursales:', error)
      } finally {
        setLoadingSucursales(false)
      }
    }
    fetchSucursales()
  }, [])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(price)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sucursalSeleccionada) return

    setLoadingReserva(true)
    try {
      const reserva = await crearReserva({
        sucursal_id: sucursalSeleccionada,
        nombre_cliente: formData.nombre,
        telefono: formData.telefono,
        email: formData.email,
        observaciones: formData.observaciones,
        items: items.map(item => ({
          producto_id: item.producto.id,
          cantidad: item.cantidad
        }))
      })
      setReservaData(reserva)
      limpiarCarrito()
    } catch (error) {
      console.error('Error al crear reserva:', error)
      alert('Error al crear la reserva. Intentá de nuevo.')
    } finally {
      setLoadingReserva(false)
    }
  }

  if (reservaData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-color)' }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Reserva #{reservaData.id} creada!</h1>
          <p className="text-gray-600 mb-4">
            Sucursal: {reservaData.sucursal_nombre}
          </p>
          <p className="text-gray-600 mb-6">
            Te contactaremos pronto para confirmar la disponibilidad de tus productos.
          </p>
          <Link 
            href="/productos"
            className="inline-block px-6 py-3 rounded-lg text-white font-medium"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            Continuar comprando
          </Link>
        </div>
      </div>
    )
  }

  if (reservaCompletada) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-color)' }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">¡Reserva creada!</h1>
          <p className="text-gray-600 mb-6">
            Tu reserva ha sido procesada correctamente. Te contactaremos pronto para confirmar la disponibilidad y coordinar el retiro en {tenant.tenant_nombre || 'la farmacia'}.
          </p>
          <Link 
            href="/productos"
            className="inline-block px-6 py-3 rounded-lg text-white font-medium"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            Continuar comprando
          </Link>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Tu carrito está vacío</h1>
          <p className="text-gray-600 mb-6">
            Agregá productos para hacer una reserva.
          </p>
          <Link 
            href="/productos"
            className="inline-block px-6 py-3 rounded-lg text-white font-medium"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            Ver productos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Carrito de Compras</h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* Items */}
        <ul className="divide-y divide-gray-200">
          {items.map(({ producto, cantidad }) => (
            <li key={producto.id} className="p-4 flex items-center gap-4">
              <div className="w-20 h-20 relative bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {producto.imagen ? (
                  <Image
                    src={producto.imagen}
                    alt={producto.nombre}
                    fill
                    className="object-contain p-2"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/productos/${producto.id}`} className="font-medium text-gray-900 hover:text-primary">
                  {producto.nombre}
                </Link>
                {producto.categoria_nombre && (
                  <p className="text-sm text-gray-500">{producto.categoria_nombre}</p>
                )}
                <p className="font-semibold" style={{ color: 'var(--primary-color)' }}>
                  {formatPrice(parseFloat(producto.precio_final))}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => actualizarCantidad(producto.id, cantidad - 1)}
                  className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
                >
                  -
                </button>
                <span className="w-8 text-center">{cantidad}</span>
                <button
                  onClick={() => actualizarCantidad(producto.id, cantidad + 1)}
                  className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
                >
                  +
                </button>
              </div>

              <div className="text-right">
                <p className="font-semibold">
                  {formatPrice(parseFloat(producto.precio_final) * cantidad)}
                </p>
                <button
                  onClick={() => quitarItem(producto.id)}
                  className="text-sm text-red-600 hover:text-red-800 mt-1"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Resumen */}
        <div className="bg-gray-50 p-4 border-t">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-600">Subtotal ({cantidadTotal()} items)</span>
            <span className="text-2xl font-bold" style={{ color: 'var(--primary-color)' }}>
              {formatPrice(total())}
            </span>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={limpiarCarrito}
              className="px-4 py-2 text-gray-600 hover:text-red-600"
            >
              Vaciar carrito
            </button>
            <button
              onClick={() => setMostrarCheckout(true)}
              className="flex-1 py-3 px-6 rounded-lg font-semibold text-white"
              style={{ backgroundColor: 'var(--primary-color)' }}
            >
              Reservar en Sucursal
            </button>
          </div>
        </div>
      </div>

      {/* Modal Checkout */}
      {mostrarCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Reservar en {tenant.tenant_nombre || 'la farmacia'}</h2>
            <p className="text-sm text-gray-600 mb-6">
              Completá tus datos y te contactaremos para confirmar la disponibilidad de tus productos.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {loadingSucursales ? (
                <div className="text-center py-4">Cargando sucursales...</div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sucursal de retiro *
                  </label>
                  <select
                    required
                    value={sucursalSeleccionada || ''}
                    onChange={(e) => setSucursalSeleccionada(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  >
                    {sucursales.map(sucursal => (
                      <option key={sucursal.id} value={sucursal.id}>
                        {sucursal.nombre} - {sucursal.direccion}
                      </option>
                    ))}
                  </select>
                  {sucursales.find(s => s.id === sucursalSeleccionada)?.horarios && (
                    <p className="text-xs text-gray-500 mt-1">
                      Horarios: {sucursales.find(s => s.id === sucursalSeleccionada)?.horarios}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  style={{ '--tw-ring-color': 'var(--primary-color)' } as any}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  style={{ '--tw-ring-color': 'var(--primary-color)' } as any}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  style={{ '--tw-ring-color': 'var(--primary-color)' } as any}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observaciones
                </label>
                <textarea
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  style={{ '--tw-ring-color': 'var(--primary-color)' } as any}
                  placeholder="Ej: Necesito algún producto específico..."
                />
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between mb-4">
                  <span className="font-medium">Total a reservar:</span>
                  <span className="font-bold text-lg" style={{ color: 'var(--primary-color)' }}>
                    {formatPrice(total())}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setMostrarCheckout(false)}
                  className="flex-1 py-2 px-4 border rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loadingReserva || !sucursalSeleccionada}
                  className="flex-1 py-2 px-4 rounded-lg font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  {loadingReserva ? 'Guardando...' : 'Confirmar Reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
