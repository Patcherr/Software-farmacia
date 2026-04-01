export interface Tenant {
  tenant_id: number | null
  tenant_nombre: string | null
  tenant_schema: string | null
  tenant_logo: string | null
  primary_color: string
  secondary_color: string
}

export interface Categoria {
  id: number
  nombre: string
  tipo: string
  tipo_display: string
  descripcion: string
  activa: boolean
  productos_count: number
}

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  categoria: number
  categoria_nombre?: string
  precio: string
  precio_oferta: string | null
  precio_final: string
  en_oferta: boolean
  stock: number
  stock_minimo: number
  imagen: string | null
  sku: string
  atributos: Record<string, any>
  activo: boolean
  fecha_creacion: string
  fecha_actualizacion: string
}

export interface CarritoItem {
  producto: Producto
  cantidad: number
}
