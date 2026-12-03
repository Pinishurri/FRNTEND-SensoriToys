import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { obtenerMensajeError, obtenerMensajeErrorDetallado } from './api.client'

const errorHttp = (status: number, data?: unknown): AxiosError => {
  const error = new AxiosError('fallo')
  error.response = { status, data } as AxiosResponse
  return error
}

describe('obtenerMensajeError', () => {
  it('usa el mensaje que envía el backend', () => {
    expect(obtenerMensajeError(errorHttp(400, { error: 'Email duplicado' }), 'x')).toBe('Email duplicado')
  })

  it('usa el mensaje por defecto si el backend no envía mensaje', () => {
    expect(obtenerMensajeError(errorHttp(500, {}), 'Error por defecto')).toBe('Error por defecto')
  })

  it('usa el mensaje por defecto si no hay respuesta', () => {
    expect(obtenerMensajeError(new AxiosError('red'), 'Sin respuesta')).toBe('Sin respuesta')
  })

  it('usa el mensaje por defecto con errores que no son de Axios', () => {
    expect(obtenerMensajeError(new Error('boom'), 'Error por defecto')).toBe('Error por defecto')
    expect(obtenerMensajeError('texto', 'Error por defecto')).toBe('Error por defecto')
  })
})

describe('obtenerMensajeErrorDetallado', () => {
  it('mensaje por defecto con errores que no son de Axios', () => {
    expect(obtenerMensajeErrorDetallado(new Error('boom'), 'Por defecto')).toBe('Por defecto')
  })

  it('detecta la falta de conexión con el servidor', () => {
    expect(obtenerMensajeErrorDetallado(new AxiosError('red'), 'x')).toMatch(/Sin conexión con el servidor/)
  })

  it.each([401, 403])('avisa que la sesión venció con el código %i', (status) => {
    expect(obtenerMensajeErrorDetallado(errorHttp(status), 'x')).toMatch(/sesión venció/)
  })

  it('devuelve el error del backend en un 400', () => {
    expect(obtenerMensajeErrorDetallado(errorHttp(400, { error: 'Stock insuficiente' }), 'x')).toBe(
      'Stock insuficiente'
    )
  })

  it('un 400 sin mensaje cae al mensaje con código HTTP', () => {
    expect(obtenerMensajeErrorDetallado(errorHttp(400, {}), 'Falló')).toBe('Falló (código HTTP 400)')
  })

  it('incluye el código HTTP en otros errores', () => {
    expect(obtenerMensajeErrorDetallado(errorHttp(500), 'Falló')).toBe('Falló (código HTTP 500)')
  })
})
