import { describe, expect, it } from 'vitest'
import { MAX_ALTERNATIVAS, elegirAlternativas } from './alternativas'
import type { OrigenVehiculo } from './tipos'

const AHORA = Date.parse('2026-12-22T15:00:00.000Z')
const FUTURO = (horas: number) => new Date(AHORA + horas * 3_600_000).toISOString()
const PASADO = (horas: number) => new Date(AHORA - horas * 3_600_000).toISOString()

type Lote = { id: string; origen: OrigenVehiculo; finSubastaUtc: string | null }
const lote = (id: string, origen: OrigenVehiculo, finSubastaUtc: string | null = null): Lote => ({
  id,
  origen,
  finSubastaUtc,
})
const ids = (lotes: Lote[]) => lotes.map((l) => l.id)

describe('elegirAlternativas', () => {
  it('primero las subastas abiertas en el orden que llegan, después el stock', () => {
    const elegidas = elegirAlternativas(
      [
        lote('oficina', 'oficina'),
        lote('a2', 'usa', FUTURO(30)),
        lote('china', 'china'),
        lote('a1', 'usa', FUTURO(2)),
      ],
      AHORA,
    )
    expect(ids(elegidas)).toEqual(['a2', 'a1', 'oficina', 'china'])
  })

  it('nunca ofrece una subasta cerrada, ni la que cierra en este mismo instante', () => {
    const elegidas = elegirAlternativas(
      [
        lote('vieja', 'usa', PASADO(5)),
        lote('ahora', 'usa', new Date(AHORA).toISOString()),
        lote('abierta', 'usa', FUTURO(1)),
      ],
      AHORA,
    )
    expect(ids(elegidas)).toEqual(['abierta'])
  })

  it('una subasta sin fecha va al final: sólo llena lo que falta', () => {
    const elegidas = elegirAlternativas(
      [
        lote('sin-fecha', 'usa', null),
        lote('oficina', 'oficina'),
        lote('abierta', 'usa', FUTURO(1)),
      ],
      AHORA,
    )
    expect(ids(elegidas)).toEqual(['abierta', 'oficina', 'sin-fecha'])
  })

  it('se queda con seis y las abiertas desplazan al stock', () => {
    const abiertas = Array.from({ length: 5 }, (_, i) => lote(`a${i}`, 'usa', FUTURO(i + 1)))
    const stock = [lote('o1', 'oficina'), lote('o2', 'oficina')]
    const elegidas = elegirAlternativas([...stock, ...abiertas], AHORA)
    expect(MAX_ALTERNATIVAS).toBe(6)
    expect(ids(elegidas)).toEqual(['a0', 'a1', 'a2', 'a3', 'a4', 'o1'])
  })

  it('con siete abiertas, ninguna del stock', () => {
    const abiertas = Array.from({ length: 7 }, (_, i) => lote(`a${i}`, 'usa', FUTURO(i + 1)))
    expect(ids(elegirAlternativas([lote('o', 'oficina'), ...abiertas], AHORA))).toEqual([
      'a0',
      'a1',
      'a2',
      'a3',
      'a4',
      'a5',
    ])
  })

  it('sin nada disponible devuelve una lista vacía, y no muta la que recibe', () => {
    const entrada = [lote('vieja', 'usa', PASADO(1))]
    const copia = [...entrada]
    expect(elegirAlternativas(entrada, AHORA)).toEqual([])
    expect(entrada).toEqual(copia)
    expect(elegirAlternativas([], AHORA)).toEqual([])
  })

  it('respeta un límite distinto', () => {
    const elegidas = elegirAlternativas([lote('o1', 'oficina'), lote('o2', 'oficina')], AHORA, 1)
    expect(ids(elegidas)).toEqual(['o1'])
  })
})
