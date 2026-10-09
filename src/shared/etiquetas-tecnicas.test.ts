import { describe, expect, it } from 'vitest'
import { etiquetaCombustible, etiquetaTransmision } from './etiquetas-tecnicas'

describe('etiquetaTransmision', () => {
  it('traduce los tres valores que nombra el documento', () => {
    expect(etiquetaTransmision('automatic')).toBe('Automática')
    expect(etiquetaTransmision('manual')).toBe('Manual')
    expect(etiquetaTransmision('cvt')).toBe('CVT')
  })

  it('traduce los otros tres valores del enum del CRM, para no mostrar «other» en español', () => {
    expect(etiquetaTransmision('other')).toBe('Otra')
    expect(etiquetaTransmision('robotizada')).toBe('Robotizada')
    expect(etiquetaTransmision('secuencial')).toBe('Secuencial')
  })

  it('no distingue mayúsculas ni espacios alrededor (el CRM trae «Automatic» y «automatic»)', () => {
    expect(etiquetaTransmision('Automatic')).toBe('Automática')
    expect(etiquetaTransmision('  MANUAL ')).toBe('Manual')
    expect(etiquetaTransmision('CVT')).toBe('CVT')
  })

  it('un valor desconocido se devuelve tal cual, nunca vacío', () => {
    expect(etiquetaTransmision('Dual-Clutch')).toBe('Dual-Clutch')
    expect(etiquetaTransmision('Tiptronic')).toBe('Tiptronic')
  })

  it('null y texto en blanco no producen etiqueta', () => {
    expect(etiquetaTransmision(null)).toBeNull()
    expect(etiquetaTransmision('')).toBeNull()
    expect(etiquetaTransmision('   ')).toBeNull()
  })
})

describe('etiquetaCombustible', () => {
  it('traduce los valores del enum del CRM', () => {
    expect(etiquetaCombustible('gasoline')).toBe('Gasolina')
    expect(etiquetaCombustible('diesel')).toBe('Diésel')
    expect(etiquetaCombustible('electric')).toBe('Eléctrico')
    expect(etiquetaCombustible('hybrid')).toBe('Híbrido')
    expect(etiquetaCombustible('plugin_hybrid')).toBe('Híbrido enchufable')
  })

  it('el texto que ya viene en español se devuelve tal cual', () => {
    expect(etiquetaCombustible('Gasolina')).toBe('Gasolina')
    expect(etiquetaCombustible('Híbrido')).toBe('Híbrido')
  })

  it('no distingue mayúsculas, devuelve el desconocido tal cual y null sin dato', () => {
    expect(etiquetaCombustible('GASOLINE')).toBe('Gasolina')
    expect(etiquetaCombustible('Biocombustible')).toBe('Biocombustible')
    expect(etiquetaCombustible(null)).toBeNull()
    expect(etiquetaCombustible('  ')).toBeNull()
  })
})
