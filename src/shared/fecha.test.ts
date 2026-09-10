import { describe, expect, it } from 'vitest'
import { formatearDesde } from './fecha'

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
