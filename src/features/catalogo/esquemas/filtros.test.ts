import { createLoader, createSerializer } from 'nuqs/server'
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

  it('vista es Rejilla por defecto, sin mirar el dispositivo', () => {
    expect(parsersFiltrosCatalogo.vista.defaultValue).toBe('rejilla')
  })

  it('una URL vieja con ?vista=rejilla se acepta y vale Rejilla', () => {
    expect(parsersFiltrosCatalogo.vista.parse('rejilla')).toBe('rejilla')
  })

  it('un valor de vista desconocido no se acepta: cae al default en el servidor', () => {
    expect(parsersFiltrosCatalogo.vista.parse('mosaico')).toBeNull()
    const { vista } = createLoader(parsersFiltrosCatalogo)('?vista=mosaico')
    expect(vista).toBe('rejilla')
  })
})

describe('serializador del catálogo', () => {
  const serializar = createSerializer(parsersFiltrosCatalogo)

  it('sin ?vista= en la URL, el estado parseado es Rejilla', () => {
    expect(createLoader(parsersFiltrosCatalogo)('/vehiculos').vista).toBe('rejilla')
  })

  it('omite vista cuando es rejilla: ningún enlace del sitio escribe vista=rejilla', () => {
    expect(serializar('/vehiculos', { vista: 'rejilla' })).toBe('/vehiculos')
    expect(serializar('/vehiculos', { vista: 'rejilla', marca: ['Toyota'], pagina: 2 })).toBe(
      '/vehiculos?marca=Toyota&pagina=2',
    )
  })

  it('conserva vista cuando es lista o tabla', () => {
    expect(serializar('/vehiculos', { vista: 'lista' })).toBe('/vehiculos?vista=lista')
    expect(serializar('/vehiculos', { vista: 'tabla', pagina: 3 })).toBe(
      '/vehiculos?pagina=3&vista=tabla',
    )
  })
})
