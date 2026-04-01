'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Producto, CarritoItem } from '@/types'

interface CarritoState {
  items: CarritoItem[]
  agregarItem: (producto: Producto, cantidad?: number) => void
  quitarItem: (productoId: number) => void
  actualizarCantidad: (productoId: number, cantidad: number) => void
  limpiarCarrito: () => void
  total: () => number
  cantidadTotal: () => number
}

export const useCarritoStore = create<CarritoState>()(
  persist(
    (set, get) => ({
      items: [],
      
      agregarItem: (producto, cantidad = 1) => {
        set((state) => {
          const existe = state.items.find(item => item.producto.id === producto.id)
          if (existe) {
            return {
              items: state.items.map(item =>
                item.producto.id === producto.id
                  ? { ...item, cantidad: item.cantidad + cantidad }
                  : item
              )
            }
          }
          return { items: [...state.items, { producto, cantidad }] }
        })
      },
      
      quitarItem: (productoId) => {
        set((state) => ({
          items: state.items.filter(item => item.producto.id !== productoId)
        }))
      },
      
      actualizarCantidad: (productoId, cantidad) => {
        if (cantidad <= 0) {
          get().quitarItem(productoId)
          return
        }
        set((state) => ({
          items: state.items.map(item =>
            item.producto.id === productoId
              ? { ...item, cantidad }
              : item
          )
        }))
      },
      
      limpiarCarrito: () => set({ items: [] }),
      
      total: () => {
        return get().items.reduce((acc, item) => {
          return acc + (parseFloat(item.producto.precio_final) * item.cantidad)
        }, 0)
      },
      
      cantidadTotal: () => {
        return get().items.reduce((acc, item) => acc + item.cantidad, 0)
      },
    }),
    {
      name: 'carrito-storage',
    }
  )
)
