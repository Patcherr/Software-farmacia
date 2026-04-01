'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { Tenant } from '@/types'

interface TenantContextType {
  tenant: Tenant | null
  loading: boolean
  error: string | null
}

const defaultTenant: Tenant = {
  tenant_id: null,
  tenant_nombre: 'Farmacia',
  tenant_schema: null,
  tenant_logo: null,
  primary_color: '#00A67E',
  secondary_color: '#005941',
}

const TenantContext = createContext<TenantContextType>({
  tenant: defaultTenant,
  loading: true,
  error: null,
})

export function useTenant() {
  return useContext(TenantContext)
}

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<Tenant>(defaultTenant)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTenant() {
      try {
        const protocol = window.location.protocol
        const host = window.location.hostname
        const url = `${protocol}//${host}:8000/api/tenant/`
        
        const response = await fetch(url)
        if (response.ok) {
          const data = await response.json()
          setTenant(data)
          applyTheme(data)
        }
      } catch (err) {
        console.log('No se pudo cargar la información de la farmacia')
      } finally {
        setLoading(false)
      }
    }

    fetchTenant()
  }, [])

  function applyTheme(tenantData: Tenant) {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--primary-color', tenantData.primary_color)
      document.documentElement.style.setProperty('--secondary-color', tenantData.secondary_color)
    }
  }

  return (
    <TenantContext.Provider value={{ tenant, loading, error }}>
      {children}
    </TenantContext.Provider>
  )
}
