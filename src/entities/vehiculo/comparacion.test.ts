import { describe, expect, it } from 'vitest'
import { alternarComparacion, construirIdComparacion, formatearIdComparacion } from './comparacion'

describe('alternarComparacion', () => {
  it('agrega un lote nuevo', () => {
    expect(alternarComparacion(['usa:a'], 'usa:b')).toEqual(['usa:a', 'usa:b'])
  })

  it('saca un lote ya marcado (toggle)', () => {
    expect(alternarComparacion(['usa:a', 'usa:b'], 'usa:a')).toEqual(['usa:b'])
  })

  it('el cuarto lote empuja al primero, tope de 3', () => {
    const conTres = ['usa:a', 'usa:b', 'usa:c']
    expect(alternarComparacion(conTres, 'usa:d')).toEqual(['usa:b', 'usa:c', 'usa:d'])
  })
})

describe('construirIdComparacion', () => {
  it('combina origen y slug con dos puntos', () => {
    expect(construirIdComparacion({ origen: 'usa', slug: 'corolla-2019' })).toBe('usa:corolla-2019')
  })
})

describe('formatearIdComparacion', () => {
  it('convierte los guiones del slug en espacios', () => {
    expect(formatearIdComparacion('usa:corolla-2019')).toBe('corolla 2019')
  })

  it('sin dos puntos, usa el id completo tal cual', () => {
    expect(formatearIdComparacion('sin-formato')).toBe('sin formato')
  })
})
