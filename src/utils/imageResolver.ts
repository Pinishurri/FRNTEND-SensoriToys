const imagenesDisponibles = import.meta.glob<string>('../assets/**/*.{png,jpg,jpeg,webp,svg}', {
  eager: true,
  import: 'default'
});

const RUTA_EXTERNA = /^(https?:)?\/\//i;
const RUTA_EMBEBIDA = /^(data|blob):/i;

const nombreDeArchivo = (ruta: string): string => ruta.split(/[\\/]/).pop() ?? '';

const imagenesPorNombre = new Map<string, string>(
  Object.entries(imagenesDisponibles).map(([ruta, url]) => [nombreDeArchivo(ruta).toLowerCase(), url])
);

const svgSinImagen =
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
  '<rect width="400" height="400" fill="#e9ecef"/>' +
  '<text x="200" y="208" font-family="Arial, sans-serif" font-size="28" fill="#6c757d" text-anchor="middle">Sin imagen</text>' +
  '</svg>';

export const IMAGEN_POR_DEFECTO = `data:image/svg+xml;utf8,${encodeURIComponent(svgSinImagen)}`;

export const resolverImagen = (nombre?: string | null): string => {
  const valor = nombre?.trim();
  if (!valor) return IMAGEN_POR_DEFECTO;
  if (RUTA_EXTERNA.test(valor) || RUTA_EMBEBIDA.test(valor)) return valor;
  return imagenesPorNombre.get(nombreDeArchivo(valor).toLowerCase()) ?? IMAGEN_POR_DEFECTO;
};

export default resolverImagen;
