import { describe, expect, it } from 'vitest'
import { etiquetaTransmision } from './etiquetas-tecnicas'

describe('etiquetaTransmision', () => {
  it('traduce los tres valores conocidos', () => {
    expect(etiquetaTransmision('automatic')).toBe('Automática')
    expect(etiquetaTransmision('manual')).toBe('Manual')
    expect(etiquetaTransmision('cvt')).toBe('CVT')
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
