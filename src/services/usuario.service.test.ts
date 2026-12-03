import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './api.client'
import UsuarioService from './usuario.service'

vi.mock('./api.client', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

describe('UsuarioService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('login hace POST a /usuarios/login y devuelve la respuesta', async () => {
    const respuesta = { token: 't', id: 1, nombre: 'Ana', email: 'a@a.cl', rol: 'ADMIN' }
    vi.mocked(apiClient.post).mockResolvedValue({ data: respuesta })

    const resultado = await UsuarioService.login({ email: 'a@a.cl', contrasenia: '1234' })

    expect(apiClient.post).toHaveBeenCalledWith('/usuarios/login', { email: 'a@a.cl', contrasenia: '1234' })
    expect(resultado).toEqual(respuesta)
  })

  it('registrar hace POST a /usuarios/registro', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({})
    const payload = { nombre: 'Ana', email: 'a@a.cl', contrasenia: '1234' }
    await UsuarioService.registrar(payload)
    expect(apiClient.post).toHaveBeenCalledWith('/usuarios/registro', payload)
  })

  it('listar devuelve [] si la respuesta no es un arreglo', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: null })
    expect(await UsuarioService.listar()).toEqual([])
    expect(apiClient.get).toHaveBeenCalledWith('/usuarios')
  })

  it('obtener pide /usuarios/:id', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { id: 2 } })
    expect(await UsuarioService.obtener(2)).toEqual({ id: 2 })
    expect(apiClient.get).toHaveBeenCalledWith('/usuarios/2')
  })

  it('actualizar hace PUT a /usuarios/:id', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 2 } })
    const payload = { nombre: 'Ana', email: 'a@a.cl' }
    await UsuarioService.actualizar(2, payload)
    expect(apiClient.put).toHaveBeenCalledWith('/usuarios/2', payload)
  })

  it('cambiarContrasenia hace PATCH a /usuarios/:id/contrasenia', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({})
    const payload = { contraseniaActual: 'a', contraseniaNueva: 'b' }
    await UsuarioService.cambiarContrasenia(2, payload)
    expect(apiClient.patch).toHaveBeenCalledWith('/usuarios/2/contrasenia', payload)
  })

  it('asignarRol envía el rol como parámetro de consulta', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 2, rol: 'ADMIN' } })
    await UsuarioService.asignarRol(2, 'ADMIN')
    expect(apiClient.put).toHaveBeenCalledWith('/usuarios/2/rol', null, { params: { rol: 'ADMIN' } })
  })

  it('desactivar hace DELETE y activar hace PUT', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({})
    vi.mocked(apiClient.put).mockResolvedValue({})
    await UsuarioService.desactivar(2)
    await UsuarioService.activar(2)
    expect(apiClient.delete).toHaveBeenCalledWith('/usuarios/2')
    expect(apiClient.put).toHaveBeenCalledWith('/usuarios/2/activar')
  })
})
