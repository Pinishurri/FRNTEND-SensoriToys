import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './api.client'
import ProductoService, { type ProductoPayload } from './producto.service'

vi.mock('./api.client', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const payload: ProductoPayload = { nombre: 'Tubo', precio: 1000, stock: 4, categoria: null }

describe('ProductoService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('listar pide /productos y devuelve los datos', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 1 }] })
    expect(await ProductoService.listar()).toEqual([{ id: 1 }])
    expect(apiClient.get).toHaveBeenCalledWith('/productos')
  })

  it('listar devuelve [] si la API no responde un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: null })
    expect(await ProductoService.listar()).toEqual([])
  })

  it('listarTodos pide /productos/todos', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] })
    expect(await ProductoService.listarTodos()).toHaveLength(2)
    expect(apiClient.get).toHaveBeenCalledWith('/productos/todos')
  })

  it('listarTodos devuelve [] si la API no responde un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: {} })
    expect(await ProductoService.listarTodos()).toEqual([])
  })

  it('obtener pide /productos/:id', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { id: 7 } })
    expect(await ProductoService.obtener(7)).toEqual({ id: 7 })
    expect(apiClient.get).toHaveBeenCalledWith('/productos/7')
  })

  it('crear hace POST a /productos con el payload', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 9, ...payload } })
    const creado = await ProductoService.crear(payload)
    expect(apiClient.post).toHaveBeenCalledWith('/productos', payload)
    expect(creado.id).toBe(9)
  })

  it('actualizar hace PUT a /productos/:id', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 3, ...payload } })
    await ProductoService.actualizar(3, payload)
    expect(apiClient.put).toHaveBeenCalledWith('/productos/3', payload)
  })

  it('eliminar hace DELETE a /productos/:id', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({})
    await ProductoService.eliminar(5)
    expect(apiClient.delete).toHaveBeenCalledWith('/productos/5')
  })

  it('subirImagen envía el archivo como FormData y devuelve la url', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: { url: 'foto.jpg' } })
    const archivo = new File(['x'], 'foto.jpg', { type: 'image/jpeg' })

    const url = await ProductoService.subirImagen(archivo)

    expect(url).toBe('foto.jpg')
    const [ruta, cuerpo, config] = vi.mocked(apiClient.post).mock.calls[0]
    expect(ruta).toBe('/productos/imagen')
    expect(cuerpo).toBeInstanceOf(FormData)
    expect((cuerpo as FormData).get('archivo')).toBe(archivo)
    expect(config).toEqual({ headers: { 'Content-Type': 'multipart/form-data' } })
  })
})
