function getBackendUrl(): string {
  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol
    const host = window.location.hostname
    const port = '8000'
    return `${protocol}//${host}:${port}`
  }
  return process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'
}

export function getApiUrl(path: string): string {
  return `${getBackendUrl()}${path}`
}

export async function fetchApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = getApiUrl(path)
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`)
  }
  
  return response.json()
}

export async function getTenant(): Promise<any> {
  return fetchApi('/api/tenant/')
}

export async function getProductos(params?: {
  categoria?: number
  search?: string
}): Promise<{ results: any[]; count: number }> {
  const searchParams = new URLSearchParams()
  if (params?.categoria) searchParams.set('categoria', params.categoria.toString())
  if (params?.search) searchParams.set('search', params.search)
  
  const query = searchParams.toString()
  return fetchApi(`/api/v1/productos/${query ? `?${query}` : ''}`)
}

export async function getProducto(id: number): Promise<any> {
  return fetchApi(`/api/v1/productos/${id}/`)
}

export async function getCategorias(): Promise<any[]> {
  return fetchApi('/api/v1/categorias/')
}

export async function getCatalogo(): Promise<any[]> {
  return fetchApi('/api/v1/productos/catalogo/')
}

export async function getSucursales(): Promise<any[]> {
  return fetchApi('/api/v1/sucursales/')
}

export async function crearReserva(data: {
  sucursal_id: number
  nombre_cliente: string
  telefono: string
  email?: string
  observaciones?: string
  items: { producto_id: number; cantidad: number }[]
}): Promise<any> {
  return fetchApi('/api/v1/reservas/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
