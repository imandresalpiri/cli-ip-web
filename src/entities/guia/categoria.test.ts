import { describe, expect, it } from 'vitest'
import { etiquetaCategoria } from './categoria'

describe('etiquetaCategoria', () => {
  it('traduce las cinco categorías conocidas', () => {
    expect(etiquetaCategoria('guia')).toBe('Guía')
    expect(etiquetaCategoria('proceso')).toBe('Proceso')
    expect(etiquetaCategoria('costos')).toBe('Costos')
    expect(etiquetaCategoria('legal')).toBe('Legal')
    expect(etiquetaCategoria('noticia')).toBe('Noticia')
  })

  it('capitaliza una categoría desconocida en vez de fallar', () => {
    expect(etiquetaCategoria('nueva')).toBe('Nueva')
  })
})
