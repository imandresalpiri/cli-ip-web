import { describe, expect, it } from 'vitest'
import { estadoRemate } from './estado-remate'

const AHORA = Date.parse('2026-10-09T15:00:00.000Z')
const FUTURO = '2026-10-10T15:00:00.000Z'
const PASADO = '2026-10-08T15:00:00.000Z'

describe('estadoRemate', () => {
  it('usa con cierre futuro es abierta', () => {
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: FUTURO }, AHORA)).toBe('abierta')
  })

  it('usa un milisegundo antes del cierre sigue abierta', () => {
    const cierre = new Date(AHORA + 1).toISOString()
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: cierre }, AHORA)).toBe('abierta')
  })

  it('usa que cierra en este mismo instante ya es cerrada, no abierta', () => {
    const cierre = new Date(AHORA).toISOString()
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: cierre }, AHORA)).toBe('cerrada')
  })

  it('usa con cierre pasado es cerrada', () => {
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: PASADO }, AHORA)).toBe('cerrada')
  })

  it('usa sin fecha de cierre es sin-fecha', () => {
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: null }, AHORA)).toBe('sin-fecha')
  })

  it('usa con una fecha ilegible es sin-fecha: no se inventa un cierre', () => {
    expect(estadoRemate({ origen: 'usa', finSubastaUtc: 'no-es-una-fecha' }, AHORA)).toBe(
      'sin-fecha',
    )
  })

  it('oficina es stock-oficina, con o sin fecha', () => {
    expect(estadoRemate({ origen: 'oficina', finSubastaUtc: null }, AHORA)).toBe('stock-oficina')
    expect(estadoRemate({ origen: 'oficina', finSubastaUtc: FUTURO }, AHORA)).toBe('stock-oficina')
  })

  it('china es stock-china, con o sin fecha', () => {
    expect(estadoRemate({ origen: 'china', finSubastaUtc: null }, AHORA)).toBe('stock-china')
    expect(estadoRemate({ origen: 'china', finSubastaUtc: PASADO }, AHORA)).toBe('stock-china')
  })

  it('depende solo de la hora inyectada: el mismo lote cambia de estado al avanzar el reloj', () => {
    const lote = { origen: 'usa' as const, finSubastaUtc: FUTURO }
    const cierreMs = Date.parse(FUTURO)
    expect(estadoRemate(lote, cierreMs - 1)).toBe('abierta')
    expect(estadoRemate(lote, cierreMs)).toBe('cerrada')
    expect(estadoRemate(lote, cierreMs + 1)).toBe('cerrada')
  })
})
