import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../context/CartContext'
import useProductos from '../hooks/useProductos'
import type { Producto } from '../services/producto.service'
import Home from './Home'

vi.mock('../hooks/useProductos', () => ({ default: vi.fn() }))

const productos: Producto[] = [
  {
    id: 1, nombre: 'Tubo de burbujas', descripcion: 'Luces y burbujas', precio: 15990, stock: 10,
    categoria: { id: 1, nombre: 'Visual' }, edad: '3+ años',
  },
  {
    id: 2, nombre: 'Mordedor de silicona', descripcion: 'Para dentición', precio: 5990, stock: 8,
    categoria: { id: 2, nombre: 'Táctil' }, edad: '0-12 meses',
  },
  {
    id: 3, nombre: 'Lámpara calmante', descripcion: 'Luz suave', precio: 12990, stock: 3,
    categoria: { id: 1, nombre: 'Visual' }, edad: '0-12 meses',
  },
]

const recargar = vi.fn()

const mockHook = (extra: Partial<ReturnType<typeof useProductos>> = {}) =>
  vi.mocked(useProductos).mockReturnValue({
    productos, loading: false, error: null, recargar, ...extra,
  })

const renderHome = (ruta = '/') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <CartProvider>
        <Home />
      </CartProvider>
    </MemoryRouter>
  )

describe('Home', () => {
  beforeEach(() => {
    localStorage.clear()
    recargar.mockReset()
    mockHook()
  })

  it('muestra todos los productos por defecto', () => {
    renderHome()
    expect(screen.getByText(/Mostrando 3 de 3 productos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tubo de burbujas' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mordedor de silicona' })).toBeInTheDocument()
  })

  it('arma los filtros sin repetir categorías ni edades', () => {
    renderHome()
    const categorias = screen.getByRole('group', { name: 'Categoría' })
    expect(categorias.querySelectorAll('button')).toHaveLength(3) // Todas + Visual + Táctil
    const edades = screen.getByRole('group', { name: 'Edad recomendada' })
    expect(edades.querySelectorAll('button')).toHaveLength(3) // Todas + 2 edades
  })

  it('filtra por categoría', async () => {
    renderHome()
    await userEvent.click(screen.getByRole('button', { name: 'Táctil' }))
    expect(screen.getByText(/Mostrando 1 de 3 productos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mordedor de silicona' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Tubo de burbujas' })).not.toBeInTheDocument()
  })

  it('filtra por edad', async () => {
    renderHome()
    await userEvent.click(screen.getByRole('button', { name: '0-12 meses' }))
    expect(screen.getByText(/Mostrando 2 de 3 productos/)).toBeInTheDocument()
  })

  it('combina categoría y edad', async () => {
    renderHome()
    await userEvent.click(screen.getByRole('button', { name: 'Visual' }))
    await userEvent.click(screen.getByRole('button', { name: '0-12 meses' }))
    expect(screen.getByText(/Mostrando 1 de 3 productos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lámpara calmante' })).toBeInTheDocument()
  })

  it('filtra por búsqueda (?q=) en nombre y descripción, sin importar mayúsculas', () => {
    renderHome('/?q=  DENTICIÓN ')
    expect(screen.getByText(/Mostrando 1 de 3 productos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mordedor de silicona' })).toBeInTheDocument()
  })

  it('muestra un mensaje si ningún producto coincide', () => {
    renderHome('/?q=dinosaurio')
    expect(screen.getByText('No se encontraron productos con los filtros seleccionados.')).toBeInTheDocument()
  })

  it('"Limpiar filtros" restablece la lista completa', async () => {
    renderHome('/?q=dinosaurio')
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getByText(/Mostrando 3 de 3 productos/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
  })

  it('muestra el estado de carga', () => {
    mockHook({ productos: [], loading: true })
    renderHome()
    expect(screen.getByText('Cargando productos…')).toBeInTheDocument()
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument()
  })

  it('muestra el error y permite reintentar', async () => {
    mockHook({ productos: [], error: new Error('falló') })
    renderHome()
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(recargar).toHaveBeenCalledTimes(1)
  })
})
