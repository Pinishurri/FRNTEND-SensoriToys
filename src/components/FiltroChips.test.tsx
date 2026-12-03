import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import FiltroChips from './FiltroChips'

const renderChips = (valor = '', onChange = vi.fn()) => {
  render(
    <FiltroChips
      etiqueta="Categoría"
      textoTodos="Todas"
      opciones={['Visual', 'Táctil']}
      valor={valor}
      onChange={onChange}
    />
  )
  return onChange
}

describe('FiltroChips', () => {
  it('muestra el grupo con su etiqueta y todas las opciones', () => {
    renderChips()
    expect(screen.getByRole('group', { name: 'Categoría' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })

  it('marca "Todas" como activo cuando no hay valor', () => {
    renderChips('')
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Visual' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('marca como activa la opción seleccionada', () => {
    renderChips('Táctil')
    expect(screen.getByRole('button', { name: 'Táctil' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('llama a onChange con la opción elegida', async () => {
    const onChange = renderChips()
    await userEvent.click(screen.getByRole('button', { name: 'Visual' }))
    expect(onChange).toHaveBeenCalledWith('Visual')
  })

  it('llama a onChange con cadena vacía al elegir "Todas"', async () => {
    const onChange = renderChips('Visual')
    await userEvent.click(screen.getByRole('button', { name: 'Todas' }))
    expect(onChange).toHaveBeenCalledWith('')
  })
})
