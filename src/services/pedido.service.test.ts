import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './api.client'
import PedidoService, { type PedidoPayload } from './pedido.service'

vi.mock('./api.client', () => ({ default: { get: vi.fn(), post: vi.fn() } }))

describe('PedidoService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('listar pide /pedidos', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 1 }] })
    expect(await PedidoService.listar()).toEqual([{ id: 1 }])
    expect(apiClient.get).toHaveBeenCalledWith('/pedidos')
  })

  it('listar devuelve [] si la respuesta no es un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: undefined })
    expect(await PedidoService.listar()).toEqual([])
  })

  it('listarPorUsuario pide /pedidos/usuario/:id', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 2 }] })
    expect(await PedidoService.listarPorUsuario(4)).toEqual([{ id: 2 }])
    expect(apiClient.get).toHaveBeenCalledWith('/pedidos/usuario/4')
  })

  it('listarPorUsuario devuelve [] si la respuesta no es un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: 'error' })
    expect(await PedidoService.listarPorUsuario(4)).toEqual([])
  })

  it('crear hace POST a /pedidos y devuelve el pedido', async () => {
    const payload: PedidoPayload = {
      usuarioId: 1,
      detalles: [{ productoId: 10, cantidad: 2, precioUnitario: 5000 }],
    }
    vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 99, total: 10000 } })

    const pedido = await PedidoService.crear(payload)

    expect(apiClient.post).toHaveBeenCalledWith('/pedidos', payload)
    expect(pedido).toEqual({ id: 99, total: 10000 })
  })
})
