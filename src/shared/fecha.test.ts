import { describe, expect, it } from 'vitest'
import { formatearDesde, formatearFechaLegal } from './fecha'

describe('formatearDesde', () => {
  it('da null cuando no viene fecha', () => {
    expect(formatearDesde(null)).toBeNull()
  })

  it('formatea mes y año en español', () => {
    expect(formatearDesde('2019-03-15')).toBe('marzo de 2019')
  })

  it('da null ante un string no parseable', () => {
    expect(formatearDesde('no es una fecha')).toBeNull()
  })

  it('no corre el mes hacia atrás en el día 1, por la zona horaria', () => {
    expect(formatearDesde('2019-03-01')).toBe('marzo de 2019')
  })
})

describe('formatearFechaLegal', () => {
  it('formatea día, mes y año en español', () => {
    expect(formatearFechaLegal('2026-09-10')).toBe('10 de septiembre de 2026')
  })

  it('no corre el día hacia atrás por la zona horaria', () => {
    expect(formatearFechaLegal('2026-01-01')).toBe('1 de enero de 2026')
  })
})
