import { describe, expect, it } from 'vitest'
import resolverImagen, { IMAGEN_POR_DEFECTO } from './imageResolver'

describe('resolverImagen', () => {
  it('la imagen por defecto es un SVG embebido', () => {
    expect(IMAGEN_POR_DEFECTO.startsWith('data:image/svg+xml')).toBe(true)
  })

  it.each([undefined, null, '', '   '])('devuelve la imagen por defecto con %j', (valor) => {
    expect(resolverImagen(valor)).toBe(IMAGEN_POR_DEFECTO)
  })

  it('respeta las URLs externas', () => {
    expect(resolverImagen('https://sitio.cl/foto.jpg')).toBe('https://sitio.cl/foto.jpg')
    expect(resolverImagen('http://sitio.cl/foto.jpg')).toBe('http://sitio.cl/foto.jpg')
    expect(resolverImagen('//cdn.sitio.cl/foto.jpg')).toBe('//cdn.sitio.cl/foto.jpg')
  })

  it('respeta las imágenes data: y blob:', () => {
    expect(resolverImagen('data:image/png;base64,AAA')).toBe('data:image/png;base64,AAA')
    expect(resolverImagen('blob:http://localhost/1234')).toBe('blob:http://localhost/1234')
  })

  it('quita espacios alrededor del valor', () => {
    expect(resolverImagen('  https://sitio.cl/foto.jpg  ')).toBe('https://sitio.cl/foto.jpg')
  })

  it('usa la imagen por defecto si el archivo no existe en assets', () => {
    expect(resolverImagen('no-existe.jpg')).toBe(IMAGEN_POR_DEFECTO)
  })

  it('encuentra una imagen de assets por su nombre, sin importar mayúsculas ni carpeta', () => {
    const directa = resolverImagen('conejotil.jpg')
    expect(directa).not.toBe(IMAGEN_POR_DEFECTO)
    expect(resolverImagen('CONEJOTIL.JPG')).toBe(directa)
    expect(resolverImagen('carpeta/otra\\conejotil.jpg')).toBe(directa)
  })
})
