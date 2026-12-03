import { beforeEach, describe, expect, it } from 'vitest'
import SesionService, { type Sesion } from './sesion.service'

const sesionAdmin: Sesion = { token: 'abc123', id: 1, nombre: 'Ana', email: 'ana@correo.cl', rol: 'ADMIN' }

describe('SesionService', () => {
  beforeEach(() => localStorage.clear())

  it('sin sesión no está autenticado y no hay token', () => {
    expect(SesionService.obtener()).toBeNull()
    expect(SesionService.obtenerToken()).toBeNull()
    expect(SesionService.estaAutenticado()).toBe(false)
    expect(SesionService.esAdmin()).toBe(false)
  })

  it('iniciar guarda la sesión y permite leerla', () => {
    SesionService.iniciar(sesionAdmin)
    expect(SesionService.obtener()).toEqual(sesionAdmin)
    expect(SesionService.obtenerToken()).toBe('abc123')
    expect(SesionService.estaAutenticado()).toBe(true)
  })

  it('reconoce al ADMIN', () => {
    SesionService.iniciar(sesionAdmin)
    expect(SesionService.esAdmin()).toBe(true)
  })

  it('un CLIENTE no es admin', () => {
    SesionService.iniciar({ ...sesionAdmin, rol: 'CLIENTE' })
    expect(SesionService.esAdmin()).toBe(false)
    expect(SesionService.estaAutenticado()).toBe(true)
  })

  it('cerrar elimina la sesión', () => {
    SesionService.iniciar(sesionAdmin)
    SesionService.cerrar()
    expect(SesionService.obtener()).toBeNull()
    expect(SesionService.estaAutenticado()).toBe(false)
  })

  it('devuelve null si el JSON guardado está corrupto', () => {
    localStorage.setItem('sesion', '{no-es-json')
    expect(SesionService.obtener()).toBeNull()
    expect(SesionService.obtenerToken()).toBeNull()
  })
})
