import { describe, expect, it } from 'vitest'
import { slugificar } from './slug'

describe('slugificar', () => {
  it('pasa a minúsculas y separa con guiones', () => {
    expect(slugificar('Qué es una cookie')).toBe('que-es-una-cookie')
  })

  it('quita acentos y signos de puntuación', () => {
    expect(slugificar('¿Cuánto tarda importar?')).toBe('cuanto-tarda-importar')
  })

  it('colapsa separadores repetidos y recorta guiones de punta', () => {
    expect(slugificar('EE. UU.')).toBe('ee-uu')
  })
})
