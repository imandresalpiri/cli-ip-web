import { describe, expect, it } from 'vitest'
import { estaCerrada, estadoRemate, filtroSinCerradas, sinCerradas } from './estado-remate'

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

describe('estaCerrada y sinCerradas', () => {
  const lote = (id: string, origen: 'usa' | 'china' | 'oficina', finSubastaUtc: string | null) => ({
    id,
    origen,
    finSubastaUtc,
  })

  it('el borde exacto del cierre: un milisegundo antes se muestra, en el instante ya no', () => {
    expect(estaCerrada(lote('x', 'usa', new Date(AHORA + 1).toISOString()), AHORA)).toBe(false)
    expect(estaCerrada(lote('x', 'usa', new Date(AHORA).toISOString()), AHORA)).toBe(true)
    expect(estaCerrada(lote('x', 'usa', new Date(AHORA - 1).toISOString()), AHORA)).toBe(true)
  })

  it('el stock y los «sin fecha» nunca están cerrados, aunque la fecha sea pasada', () => {
    expect(estaCerrada(lote('o', 'oficina', PASADO), AHORA)).toBe(false)
    expect(estaCerrada(lote('c', 'china', PASADO), AHORA)).toBe(false)
    expect(estaCerrada(lote('s', 'usa', null), AHORA)).toBe(false)
    expect(estaCerrada(lote('i', 'usa', 'no-es-una-fecha'), AHORA)).toBe(false)
  })

  it('sinCerradas descarta sólo lo cerrado, conserva el orden y no muta la lista', () => {
    const entrada = [
      lote('cerrada', 'usa', PASADO),
      lote('abierta', 'usa', FUTURO),
      lote('sin-fecha', 'usa', null),
      lote('oficina', 'oficina', null),
      lote('en-el-borde', 'usa', new Date(AHORA).toISOString()),
    ]
    const copia = [...entrada]
    expect(sinCerradas(entrada, AHORA).map((l) => l.id)).toEqual([
      'abierta',
      'sin-fecha',
      'oficina',
    ])
    expect(entrada).toEqual(copia)
  })

  it('la misma lista cambia con la hora: lo que estaba abierto al guardarse ya no se dibuja', () => {
    const entrada = [lote('abierta', 'usa', FUTURO)]
    expect(sinCerradas(entrada, AHORA)).toHaveLength(1)
    expect(sinCerradas(entrada, Date.parse(FUTURO))).toHaveLength(0)
  })
})

describe('filtroSinCerradas', () => {
  it('es el complemento de «cerrada» en la consulta: no-usa, sin fecha o cierre posterior a ahora', () => {
    expect(filtroSinCerradas(AHORA)).toBe(
      'origen.neq.usa,fin_subasta_utc.is.null,fin_subasta_utc.gt.2026-10-09T15:00:00.000Z',
    )
  })

  it('usa la hora que recibe, no la del reloj', () => {
    expect(filtroSinCerradas(Date.parse('2027-01-02T03:04:05.678Z'))).toContain(
      'fin_subasta_utc.gt.2027-01-02T03:04:05.678Z',
    )
  })
})
