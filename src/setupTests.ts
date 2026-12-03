import '@testing-library/jest-dom/vitest'

// Respaldo: algunas versiones de Node traen un `localStorage` propio incompleto
// que pisa al de jsdom. Si pasa, usamos uno en memoria para las pruebas.
if (typeof globalThis.localStorage?.clear !== 'function') {
  const datos = new Map<string, string>()
  const almacenamiento = {
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => void datos.set(clave, String(valor)),
    removeItem: (clave: string) => void datos.delete(clave),
    clear: () => datos.clear(),
    key: (indice: number) => [...datos.keys()][indice] ?? null,
    get length() {
      return datos.size
    },
  }
  Object.defineProperty(globalThis, 'localStorage', { value: almacenamiento, configurable: true })
}
