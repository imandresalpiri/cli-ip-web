import { describe, expect, it } from 'vitest'
import { etiquetaCategoriaPregunta } from './categoria'

describe('etiquetaCategoriaPregunta', () => {
  it('traduce las seis categorías conocidas', () => {
    expect(etiquetaCategoriaPregunta('general')).toBe('General')
    expect(etiquetaCategoriaPregunta('usa')).toBe('EE. UU.')
    expect(etiquetaCategoriaPregunta('china')).toBe('China')
    expect(etiquetaCategoriaPregunta('oficina')).toBe('Oficina')
    expect(etiquetaCategoriaPregunta('pagos')).toBe('Pagos')
    expect(etiquetaCategoriaPregunta('legal')).toBe('Legal')
  })

  it('capitaliza una categoría desconocida en vez de fallar', () => {
    expect(etiquetaCategoriaPregunta('nueva')).toBe('Nueva')
  })
})
