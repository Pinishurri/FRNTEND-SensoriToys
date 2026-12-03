import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Producto } from '../services/producto.service'
import { CartProvider, useCart } from './CartContext'

const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>

const crearProducto = (extra: Partial<Producto> = {}): Producto => ({
  id: 1,
  nombre: 'Tubo de burbujas',
  precio: 10000,
  stock: 3,
  categoria: null,
  ...extra,
})

describe('CartContext', () => {
  beforeEach(() => localStorage.clear())

  it('agrega un producto nuevo con cantidad 1', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto()))
    expect(result.current.cart).toHaveLength(1)
    expect(result.current.cart[0].cantidad).toBe(1)
  })

  it('no agrega productos sin stock', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto({ stock: 0 })))
    expect(result.current.cart).toHaveLength(0)
  })

  it('incrementa la cantidad si el producto ya está en el carrito', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    const producto = crearProducto({ stock: 5 })
    act(() => {
      result.current.addToCart(producto)
      result.current.addToCart(producto)
    })
    expect(result.current.cart).toHaveLength(1)
    expect(result.current.cart[0].cantidad).toBe(2)
  })

  it('no supera el stock al agregar varias veces', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    const producto = crearProducto({ stock: 2 })
    act(() => {
      result.current.addToCart(producto)
      result.current.addToCart(producto)
      result.current.addToCart(producto)
    })
    expect(result.current.cart[0].cantidad).toBe(2)
  })

  it('removeFromCart elimina solo el producto indicado', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => {
      result.current.addToCart(crearProducto({ id: 1 }))
      result.current.addToCart(crearProducto({ id: 2 }))
    })
    act(() => result.current.removeFromCart(1))
    expect(result.current.cart.map((item) => item.id)).toEqual([2])
  })

  it('updateQuantity ignora cantidades menores a 1', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto({ stock: 5 })))
    act(() => result.current.updateQuantity(1, 0))
    expect(result.current.cart[0].cantidad).toBe(1)
  })

  it('updateQuantity cambia la cantidad y la limita al stock', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto({ stock: 5 })))
    act(() => result.current.updateQuantity(1, 4))
    expect(result.current.cart[0].cantidad).toBe(4)
    act(() => result.current.updateQuantity(1, 99))
    expect(result.current.cart[0].cantidad).toBe(5)
  })

  it('calcula el total sumando precio por cantidad', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => {
      result.current.addToCart(crearProducto({ id: 1, precio: 10000, stock: 5 }))
      result.current.addToCart(crearProducto({ id: 1, precio: 10000, stock: 5 }))
      result.current.addToCart(crearProducto({ id: 2, precio: 5000 }))
    })
    expect(result.current.total).toBe(25000)
  })

  it('clearCart vacía el carrito y deja el total en 0', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto()))
    act(() => result.current.clearCart())
    expect(result.current.cart).toEqual([])
    expect(result.current.total).toBe(0)
  })

  it('guarda el carrito en localStorage', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addToCart(crearProducto()))
    const guardado = JSON.parse(localStorage.getItem('cart') ?? '[]')
    expect(guardado).toHaveLength(1)
    expect(guardado[0].nombre).toBe('Tubo de burbujas')
  })

  it('carga el carrito guardado al iniciar', () => {
    localStorage.setItem('cart', JSON.stringify([{ ...crearProducto(), cantidad: 2 }]))
    const { result } = renderHook(() => useCart(), { wrapper })
    expect(result.current.cart[0].cantidad).toBe(2)
  })

  it('arranca vacío si el localStorage está corrupto', () => {
    localStorage.setItem('cart', '{no-es-json')
    const { result } = renderHook(() => useCart(), { wrapper })
    expect(result.current.cart).toEqual([])
  })

  it('useCart lanza error fuera de un CartProvider', () => {
    expect(() => renderHook(() => useCart())).toThrow(/CartProvider/)
  })
})
