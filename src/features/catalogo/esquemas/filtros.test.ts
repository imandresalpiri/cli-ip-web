import { describe, expect, it } from 'vitest'
import { parsersFiltrosCatalogo } from './filtros'

describe('parsersFiltrosCatalogo', () => {
  it('una URL vieja de un solo valor (?marca=Toyota) sigue resolviendo como array', () => {
    expect(parsersFiltrosCatalogo.marca.parse('Toyota')).toEqual(['Toyota'])
  })

  it('un valor con separador se parte en varios', () => {
    expect(parsersFiltrosCatalogo.marca.parse('Toyota,Honda')).toEqual(['Toyota', 'Honda'])
  })

  it('origen valida contra los literales conocidos', () => {
    expect(parsersFiltrosCatalogo.origen.parse('usa')).toEqual(['usa'])
  })

  it('pagina y orden traen su valor por defecto', () => {
    expect(parsersFiltrosCatalogo.pagina.defaultValue).toBe(1)
    expect(parsersFiltrosCatalogo.orden.defaultValue).toBe('cierre')
  })

  it('vista trae tabla como default', () => {
    expect(parsersFiltrosCatalogo.vista.defaultValue).toBe('tabla')
  })
})
