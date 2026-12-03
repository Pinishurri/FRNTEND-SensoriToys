import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProductoService, { type Producto } from '../services/producto.service'
import useProductos from './useProductos'

vi.mock('../services/producto.service', () => ({ default: { listar: vi.fn() } }))

const productos: Producto[] = [
  { id: 1, nombre: 'Tubo', precio: 1000, stock: 5, categoria: null },
  { id: 2, nombre: 'Mordedor', precio: 2000, stock: 2, categoria: null },
]

describe('useProductos', () => {
  beforeEach(() => {
    vi.mocked(ProductoService.listar).mockReset()
  })

  it('empieza cargando y luego entrega los productos', async () => {
    vi.mocked(ProductoService.listar).mockResolvedValue(productos)
    const { result } = renderHook(() => useProductos())

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.productos).toEqual(productos)
    expect(result.current.error).toBeNull()
  })

  it('guarda el error si la carga falla', async () => {
    vi.mocked(ProductoService.listar).mockRejectedValue(new Error('Sin conexión'))
    const { result } = renderHook(() => useProductos())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error?.message).toBe('Sin conexión')
    expect(result.current.productos).toEqual([])
  })

  it('usa un mensaje genérico si el error no es una instancia de Error', async () => {
    vi.mocked(ProductoService.listar).mockRejectedValue('texto suelto')
    const { result } = renderHook(() => useProductos())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error?.message).toBe('Error desconocido al cargar productos')
  })

  it('recargar vuelve a pedir los productos y limpia el error', async () => {
    vi.mocked(ProductoService.listar).mockRejectedValueOnce(new Error('falló'))
    vi.mocked(ProductoService.listar).mockResolvedValueOnce(productos)
    const { result } = renderHook(() => useProductos())
    await waitFor(() => expect(result.current.error).not.toBeNull())

    await act(async () => {
      await result.current.recargar()
    })

    expect(ProductoService.listar).toHaveBeenCalledTimes(2)
    expect(result.current.error).toBeNull()
    expect(result.current.productos).toEqual(productos)
  })
})