import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import SesionService from '../services/sesion.service'
import RutaAdmin from './RutaAdmin'

const renderRuta = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<RutaAdmin><p>Panel admin</p></RutaAdmin>} />
        <Route path="/login" element={<p>Pantalla login</p>} />
      </Routes>
    </MemoryRouter>
  )

describe('RutaAdmin', () => {
  beforeEach(() => localStorage.clear())

  it('redirige a /login si no hay sesión', () => {
    renderRuta()
    expect(screen.getByText('Pantalla login')).toBeInTheDocument()
    expect(screen.queryByText('Panel admin')).not.toBeInTheDocument()
  })

  it('redirige a /login si el usuario es CLIENTE', () => {
    SesionService.iniciar({ token: 't', id: 2, nombre: 'Luis', email: 'l@l.cl', rol: 'CLIENTE' })
    renderRuta()
    expect(screen.getByText('Pantalla login')).toBeInTheDocument()
  })

  it('muestra el contenido si el usuario es ADMIN', () => {
    SesionService.iniciar({ token: 't', id: 1, nombre: 'Ana', email: 'a@a.cl', rol: 'ADMIN' })
    renderRuta()
    expect(screen.getByText('Panel admin')).toBeInTheDocument()
  })
})
