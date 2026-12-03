import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Producto } from '../services/producto.service'
import ProductoCard from './ProductoCard'

const { addToCart } = vi.hoisted(() => ({ addToCart: vi.fn() }))
vi.mock('../context/CartContext', () => ({ useCart: () => ({ addToCart }) }))

const base: Producto = { id: 1, nombre: 'Mordedor', precio: 9990, stock: 10, categoria: null }

const renderCard = (extra: Partial<Producto> = {}) =>
  render(
    <MemoryRouter>
      <ProductoCard producto={{ ...base, ...extra }} />
    </MemoryRouter>
  )

describe('ProductoCard', () => {
  beforeEach(() => {
    addToCart.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('muestra el nombre con enlace al detalle y el precio formateado', () => {
    renderCard()
    expect(screen.getByRole('link', { name: 'Mordedor' })).toHaveAttribute('href', '/producto/1')
    expect(screen.getByText('$9.990')).toBeInTheDocument()
  })

  it('muestra categoría y edad separadas por un punto', () => {
    renderCard({ categoria: { id: 1, nombre: 'Sensorial' }, edad: '0-12 meses' })
    expect(screen.getByText('Sensorial · 0-12 meses')).toBeInTheDocument()
  })

  it('muestra "Sin imagen" cuando no hay imagenUrl', () => {
    renderCard()
    expect(screen.getByText('Sin imagen')).toBeInTheDocument()
  })

  it('muestra la imagen cuando hay imagenUrl', () => {
    const { container } = renderCard({ imagenUrl: 'https://sitio.cl/foto.jpg' })
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://sitio.cl/foto.jpg')
  })

  it('deshabilita el botón y muestra la etiqueta si está agotado', () => {
    renderCard({ stock: 0 })
    expect(screen.getByRole('button', { name: 'Agotado' })).toBeDisabled()
    expect(screen.getAllByText('Agotado')).toHaveLength(2)
  })

  it('avisa cuando quedan pocas unidades (5 o menos)', () => {
    renderCard({ stock: 5 })
    expect(screen.getByText('¡Quedan 5!')).toBeInTheDocument()
  })

  it('no avisa stock bajo cuando hay más de 5 unidades', () => {
    renderCard({ stock: 6 })
    expect(screen.queryByText(/Quedan/)).not.toBeInTheDocument()
  })

  it('llama a addToCart con el producto al hacer clic', async () => {
    renderCard()
    await userEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }))
    expect(addToCart).toHaveBeenCalledTimes(1)
    expect(addToCart).toHaveBeenCalledWith(base)
  })

  it('confirma "Agregado al carrito" y vuelve al texto original a los 1,5 s', () => {
    vi.useFakeTimers()
    renderCard()
    fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }))
    expect(screen.getByRole('button', { name: 'Agregado al carrito' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeInTheDocument()
  })
})