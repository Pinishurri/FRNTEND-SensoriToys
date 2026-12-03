import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './api.client'
import ReclamoService, { ETIQUETA_ESTADO, ETIQUETA_MOTIVO } from './reclamo.service'

vi.mock('./api.client', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}))

describe('ReclamoService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('listar pide /reclamos y devuelve [] si no es un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: [{ id: 1 }] })
    expect(await ReclamoService.listar()).toEqual([{ id: 1 }])
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: null })
    expect(await ReclamoService.listar()).toEqual([])
    expect(apiClient.get).toHaveBeenCalledWith('/reclamos')
  })

  it('listarPorUsuario pide /reclamos/usuario/:id', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] })
    await ReclamoService.listarPorUsuario(3)
    expect(apiClient.get).toHaveBeenCalledWith('/reclamos/usuario/3')
  })

  it('crear hace POST a /reclamos', async () => {
    const payload = { usuarioId: 1, pedidoId: null, motivo: 'RETRASO' as const, descripcion: 'Llegó tarde' }
    vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 5, ...payload } })
    const reclamo = await ReclamoService.crear(payload)
    expect(apiClient.post).toHaveBeenCalledWith('/reclamos', payload)
    expect(reclamo.id).toBe(5)
  })

  it('actualizarEstado hace PATCH con el nuevo estado', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: { id: 5, estado: 'RESUELTO' } })
    await ReclamoService.actualizarEstado(5, 'RESUELTO')
    expect(apiClient.patch).toHaveBeenCalledWith('/reclamos/5/estado', { estado: 'RESUELTO' })
  })

  it('tiene etiqueta legible para cada motivo y estado', () => {
    expect(ETIQUETA_MOTIVO.PRODUCTO_DEFECTUOSO).toBe('Producto defectuoso')
    expect(ETIQUETA_MOTIVO.RETRASO).toBe('Retraso en la entrega')
    expect(ETIQUETA_ESTADO.EN_REVISION).toBe('En revisión')
    expect(Object.keys(ETIQUETA_MOTIVO)).toHaveLength(4)
    expect(Object.keys(ETIQUETA_ESTADO)).toHaveLength(3)
  })
})
