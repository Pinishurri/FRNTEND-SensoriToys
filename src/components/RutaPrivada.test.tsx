import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import SesionService from '../services/sesion.service'
import RutaPrivada from './RutaPrivada'

const PantallaLogin = () => {
  const location = useLocation()
  const estado = location.state as { desde?: string } | null
  return <p>Login (desde: {estado?.desde ?? 'ninguna'})</p>
}

const renderRuta = () =>
  render(
    <MemoryRouter initialEntries={['/pedidos']}>
      <Routes>
        <Route path="/pedidos" element={<RutaPrivada><p>Mis pedidos</p></RutaPrivada>} />
        <Route path="/login" element={<PantallaLogin />} />
      </Routes>
    </MemoryRouter>
  )

describe('RutaPrivada', () => {
  beforeEach(() => localStorage.clear())

  it('redirige a /login recordando la ruta de origen si no hay sesión', () => {
    renderRuta()
    expect(screen.getByText('Login (desde: /pedidos)')).toBeInTheDocument()
    expect(screen.queryByText('Mis pedidos')).not.toBeInTheDocument()
  })

  it('muestra el contenido si hay sesión', () => {
    SesionService.iniciar({ token: 't', id: 2, nombre: 'Luis', email: 'l@l.cl', rol: 'CLIENTE' })
    renderRuta()
    expect(screen.getByText('Mis pedidos')).toBeInTheDocument()
  })
})
