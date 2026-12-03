import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import UsuarioService from '../services/usuario.service'
import Register from './Register'

vi.mock('../services/usuario.service', () => ({ default: { registrar: vi.fn() } }))

const renderRegister = () =>
  render(
    <MemoryRouter initialEntries={['/registro']}>
      <Routes>
        <Route path="/registro" element={<Register />} />
        <Route path="/login" element={<p>Pantalla login</p>} />
      </Routes>
    </MemoryRouter>
  )

const completar = async (confirmacion: string) => {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Nombre'), ' Ana ')
  await user.type(screen.getByLabelText('Primer apellido'), 'Pérez')
  await user.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl')
  await user.type(screen.getByLabelText('Contraseña'), 'secreta123')
  await user.type(screen.getByLabelText('Confirmar contraseña'), confirmacion)
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('Register', () => {
  beforeEach(() => {
    vi.mocked(UsuarioService.registrar).mockReset()
  })

  it('no envía el formulario si las contraseñas no coinciden', async () => {
    renderRegister()

    await completar('otraClave')

    expect(await screen.findByRole('alert')).toHaveTextContent('Las contraseñas no coinciden.')
    expect(UsuarioService.registrar).not.toHaveBeenCalled()
  })

  it('registra al usuario con los datos limpios y va al login', async () => {
    vi.mocked(UsuarioService.registrar).mockResolvedValue(undefined)
    renderRegister()

    await completar('secreta123')

    expect(await screen.findByText('Pantalla login')).toBeInTheDocument()
    expect(UsuarioService.registrar).toHaveBeenCalledWith({
      nombre: 'Ana',
      apellido: 'Pérez',
      segundoApellido: '',
      email: 'ana@correo.cl',
      contrasenia: 'secreta123',
    })
  })

  it('muestra el error del backend si el registro falla', async () => {
    const error = new AxiosError('400')
    error.response = { status: 400, data: { error: 'El correo ya está registrado' } } as AxiosResponse
    vi.mocked(UsuarioService.registrar).mockRejectedValue(error)
    renderRegister()

    await completar('secreta123')

    expect(await screen.findByRole('alert')).toHaveTextContent('El correo ya está registrado')
    expect(screen.queryByText('Pantalla login')).not.toBeInTheDocument()
  })
})