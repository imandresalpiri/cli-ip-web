import { describe, expect, it } from 'vitest'
import { paginaValida } from './paginacion'

describe('paginaValida', () => {
  it('deja pasar una página dentro de rango', () => {
    expect(paginaValida(2, 20, 12)).toBe(2)
  })

  it('cae a 1 cuando la página pedida queda fuera de rango', () => {
    expect(paginaValida(5, 20, 12)).toBe(1)
  })

  it('cae a 1 cuando no hay resultados', () => {
    expect(paginaValida(1, 0, 12)).toBe(1)
  })

  it('cae a 1 con una página pedida menor a 1', () => {
    expect(paginaValida(0, 20, 12)).toBe(1)
  })
})
