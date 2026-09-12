import { describe, expect, it } from 'vitest'
import { etiquetaEstadoDocumento, etiquetaMedioPago } from './etiquetas'

describe('etiquetaEstadoDocumento', () => {
  it('traduce los tres valores conocidos del CRM', () => {
    expect(etiquetaEstadoDocumento('approved')).toEqual({ etiqueta: 'Aprobado', tono: 'ok' })
    expect(etiquetaEstadoDocumento('pending')).toEqual({ etiqueta: 'Pendiente', tono: 'aviso' })
    expect(etiquetaEstadoDocumento('rejected')).toEqual({ etiqueta: 'Rechazado', tono: 'alerta' })
  })

  it('cae a un tono neutro con el valor crudo legible ante un estado que no conoce', () => {
    expect(etiquetaEstadoDocumento('under_review')).toEqual({
      etiqueta: 'under review',
      tono: 'neutro',
    })
  })
})

describe('etiquetaMedioPago', () => {
  it('traduce los tres medios conocidos del CRM', () => {
    expect(etiquetaMedioPago('cash')).toBe('Efectivo')
    expect(etiquetaMedioPago('transfer')).toBe('Transferencia')
    expect(etiquetaMedioPago('check')).toBe('Cheque')
  })

  it('cae al valor crudo legible ante un medio que no conoce', () => {
    expect(etiquetaMedioPago('wire_transfer')).toBe('wire transfer')
  })
})
