import { describe, expect, it } from 'vitest'
import { agruparPorRemate, agruparSegunOrden, tituloGrupo } from './agrupar-por-remate'
import type { OrigenVehiculo } from './tipos'

const AHORA = Date.parse('2026-10-09T15:00:00.000Z')
const FUTURO = (horas: number) => new Date(AHORA + horas * 3_600_000).toISOString()
const PASADO = (horas: number) => new Date(AHORA - horas * 3_600_000).toISOString()

type Lote = { id: string; origen: OrigenVehiculo; finSubastaUtc: string | null }
const lote = (id: string, origen: OrigenVehiculo, finSubastaUtc: string | null = null): Lote => ({
  id,
  origen,
  finSubastaUtc,
})
const ids = (lotes: Lote[]) => lotes.map((l) => l.id)

describe('agruparPorRemate', () => {
  it('ordena los grupos: subastas abiertas, inventario sin remate, subastas cerradas', () => {
    const grupos = agruparPorRemate(
      [
        lote('cerrada', 'usa', PASADO(5)),
        lote('oficina', 'oficina'),
        lote('abierta', 'usa', FUTURO(5)),
      ],
      AHORA,
    )
    expect(grupos.map((g) => g.clave)).toEqual([
      'subastas-abiertas',
      'inventario-sin-remate',
      'subastas-cerradas',
    ])
  })

  it('una subasta vencida que llega primero de la página se manda al final de todo', () => {
    const grupos = agruparPorRemate(
      [
        lote('vencida', 'usa', PASADO(48)),
        lote('abierta', 'usa', FUTURO(2)),
        lote('china', 'china'),
      ],
      AHORA,
    )
    expect(grupos.at(-1)).toMatchObject({ clave: 'subastas-cerradas' })
    expect(ids(grupos.flatMap((g) => g.vehiculos))).toEqual(['abierta', 'china', 'vencida'])
  })

  it('las abiertas conservan el orden por cierre y las sin fecha van al final de su grupo', () => {
    const [abiertas] = agruparPorRemate(
      [
        lote('sin-fecha', 'usa', null),
        lote('cierra-pronto', 'usa', FUTURO(1)),
        lote('cierra-despues', 'usa', FUTURO(30)),
      ],
      AHORA,
    )
    expect(abiertas?.clave).toBe('subastas-abiertas')
    expect(ids(abiertas?.vehiculos ?? [])).toEqual(['cierra-pronto', 'cierra-despues', 'sin-fecha'])
  })

  it('el inventario junta oficina y china en el orden en que llegaron', () => {
    const grupos = agruparPorRemate(
      [lote('o1', 'oficina'), lote('c1', 'china'), lote('o2', 'oficina')],
      AHORA,
    )
    expect(grupos).toHaveLength(1)
    expect(ids(grupos[0]?.vehiculos ?? [])).toEqual(['o1', 'c1', 'o2'])
  })

  it('omite los grupos vacíos', () => {
    const grupos = agruparPorRemate([lote('a', 'usa', FUTURO(3)), lote('b', 'usa', null)], AHORA)
    expect(grupos.map((g) => g.clave)).toEqual(['subastas-abiertas'])
  })

  it('una página de un solo grupo devuelve un solo grupo (la vista no pone encabezado)', () => {
    const grupos = agruparPorRemate([lote('o1', 'oficina'), lote('o2', 'oficina')], AHORA)
    expect(grupos).toHaveLength(1)
  })

  it('una página vacía no tiene grupos', () => {
    expect(agruparPorRemate([], AHORA)).toEqual([])
  })

  it('no pierde ni duplica lotes, y no muta la lista que recibe', () => {
    const entrada = [
      lote('1', 'usa', PASADO(1)),
      lote('2', 'oficina'),
      lote('3', 'usa', FUTURO(1)),
      lote('4', 'usa', null),
      lote('5', 'china'),
    ]
    const copia = [...entrada]
    const grupos = agruparPorRemate(entrada, AHORA)
    expect(ids(grupos.flatMap((g) => g.vehiculos)).sort()).toEqual(['1', '2', '3', '4', '5'])
    expect(entrada).toEqual(copia)
  })

  it('el cierre en este mismo instante cuenta como cerrada', () => {
    const grupos = agruparPorRemate([lote('ahora', 'usa', new Date(AHORA).toISOString())], AHORA)
    expect(grupos.map((g) => g.clave)).toEqual(['subastas-cerradas'])
  })
})

describe('agruparSegunOrden', () => {
  const pagina = [
    lote('cerrada', 'usa', PASADO(5)),
    lote('oficina', 'oficina'),
    lote('abierta', 'usa', FUTURO(5)),
  ]

  it('con orden por cierre agrupa', () => {
    expect(agruparSegunOrden(pagina, 'cierre', AHORA).map((g) => g.clave)).toEqual([
      'subastas-abiertas',
      'inventario-sin-remate',
      'subastas-cerradas',
    ])
  })

  it.each(['precio_asc', 'precio_desc', 'anio', 'km', 'recientes'] as const)(
    'con orden %s no hay grupos y el orden de la página queda intacto',
    (orden) => {
      const grupos = agruparSegunOrden(pagina, orden, AHORA)
      expect(grupos).toHaveLength(1)
      expect(grupos[0]?.clave).toBe('todos')
      expect(ids(grupos[0]?.vehiculos ?? [])).toEqual(['cerrada', 'oficina', 'abierta'])
    },
  )
})

describe('tituloGrupo', () => {
  it('da el título de cada grupo y null para la página sin agrupar', () => {
    expect(tituloGrupo('subastas-abiertas')).toBe('Subastas abiertas')
    expect(tituloGrupo('inventario-sin-remate')).toBe('Inventario sin remate')
    expect(tituloGrupo('subastas-cerradas')).toBe('Subastas cerradas')
    expect(tituloGrupo('todos')).toBeNull()
  })
})
