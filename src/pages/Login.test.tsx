import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SesionService from '../services/sesion.service'
import UsuarioService from '../services/usuario.service'
import Login from './Login'

vi.mock('../services/usuario.service', () => ({ default: { login: vi.fn() } }))

type EntradaRuta = string | { pathname: string; state: unknown }

const renderLogin = (entrada: EntradaRuta = '/login') =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<p>Inicio</p>} />
        <Route path="/admin" element={<p>Panel admin</p>} />
        <Route path="/pedidos" element={<p>Mis pedidos</p>} />
      </Routes>
    </MemoryRouter>
  )

const completarYEnviar = async () => {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Correo electrónico'), '  ana@correo.cl ')
  await user.type(screen.getByLabelText('Contraseña'), 'secreta123')
  await user.click(screen.getByRole('button', { name: 'Ingresar' }))
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(UsuarioService.login).mockReset()
  })

  it('muestra el formulario', () => {
    renderLogin()
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/registro')
  })

  it('muestra el mensaje que llega desde el registro', () => {
    renderLogin({ pathname: '/login', state: { mensaje: 'Tu cuenta fue creada.' } })
    expect(screen.getByRole('status')).toHaveTextContent('Tu cuenta fue creada.')
  })

  it('un CLIENTE inicia sesión, se guarda la sesión y va al inicio', async () => {
    const respuesta = { token: 't1', id: 5, nombre: 'Ana', email: 'ana@correo.cl', rol: 'CLIENTE' as const }
    vi.mocked(UsuarioService.login).mockResolvedValue(respuesta)
    renderLogin()

    await completarYEnviar()

    expect(await screen.findByText('Inicio')).toBeInTheDocument()
    expect(UsuarioService.login).toHaveBeenCalledWith({ email: 'ana@correo.cl', contrasenia: 'secreta123' })
    expect(SesionService.obtener()).toEqual(respuesta)
  })

  it('un ADMIN va al panel de administración', async () => {
    vi.mocked(UsuarioService.login).mockResolvedValue({
      token: 't2', id: 1, nombre: 'Admin', email: 'ana@correo.cl', rol: 'ADMIN',
    })
    renderLogin()

    await completarYEnviar()

    expect(await screen.findByText('Panel admin')).toBeInTheDocument()
  })

  it('vuelve a la ruta de origen si venía de una ruta privada', async () => {
    vi.mocked(UsuarioService.login).mockResolvedValue({
      token: 't3', id: 5, nombre: 'Ana', email: 'ana@correo.cl', rol: 'CLIENTE',
    })
    renderLogin({ pathname: '/login', state: { desde: '/pedidos' } })

    await completarYEnviar()

    expect(await screen.findByText('Mis pedidos')).toBeInTheDocument()
  })

  it('muestra el error del backend si las credenciales fallan', async () => {
    const error = new AxiosError('401')
    error.response = { status: 400, data: { error: 'Credenciales inválidas' } } as AxiosResponse
    vi.mocked(UsuarioService.login).mockRejectedValue(error)
    renderLogin()

    await completarYEnviar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales inválidas')
    expect(SesionService.estaAutenticado()).toBe(false)
  })

  it('muestra un mensaje genérico si falla la conexión', async () => {
    vi.mocked(UsuarioService.login).mockRejectedValue(new Error('network'))
    renderLogin()

    await completarYEnviar()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor')
  })
})
