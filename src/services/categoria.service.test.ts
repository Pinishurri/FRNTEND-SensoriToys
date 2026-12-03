import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './api.client'
import CategoriaService from './categoria.service'

vi.mock('./api.client', () => ({ default: { get: vi.fn() } }))

describe('CategoriaService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('listar pide /categorias', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 1, nombre: 'Visual' }] })
    expect(await CategoriaService.listar()).toEqual([{ id: 1, nombre: 'Visual' }])
    expect(apiClient.get).toHaveBeenCalledWith('/categorias')
  })

  it('listar devuelve [] si la respuesta no es un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: 'mal' })
    expect(await CategoriaService.listar()).toEqual([])
  })
})
