'use client'

import { useTenant } from '@/context/TenantContext'
import Link from 'next/link'

export function Footer() {
  const { tenant } = useTenant()

  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--primary-color)' }}>
              {tenant.tenant_nombre || 'Farmacia'}
            </h3>
            <p className="text-gray-400 text-sm">
              Tu farmacia de confianza. Productos de calidad y atención personalizada.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Enlaces</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white transition">Inicio</Link>
              </li>
              <li>
                <Link href="/productos" className="hover:text-white transition">Productos</Link>
              </li>
              <li>
                <Link href="/carrito" className="hover:text-white transition">Carrito</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              {tenant.direccion && <li>{tenant.direccion}</li>}
              {tenant.telefono && <li>Tel: {tenant.telefono}</li>}
              {tenant.email && <li>Email: {tenant.email}</li>}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} {tenant.tenant_nombre || 'Farmacia'}. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
