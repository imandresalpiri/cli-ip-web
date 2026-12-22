import { describe, expect, it } from 'vitest'
import { type DatosPortada, MAX_PROXIMOS_CIERRES, elegirPortada } from './portada-remate'

// 18:00 del viernes 9 en La Paz (UTC−4): en UTC ya son las 22:00 del mismo
// día, y el día de La Paz termina a las 03:59:59.999 UTC del sábado 10.
const AHORA = Date.parse('2026-10-09T22:00:00.000Z')

type Lote = DatosPortada & { id: string }

function subasta(id: string, finSubastaUtc: string | null): Lote {
  return { id, origen: 'usa', finSubastaUtc, destacado: false, publicadoEn: '2026-10-01T00:00:00Z' }
}

function stock(
  id: string,
  origen: 'oficina' | 'china',
  opciones: { destacado?: boolean; publicadoEn?: string } = {},
): Lote {
  return {
    id,
    origen,
    finSubastaUtc: null,
    destacado: opciones.destacado ?? false,
    publicadoEn: opciones.publicadoEn ?? '2026-10-01T00:00:00Z',
  }
}

const ids = (lotes: Lote[]) => lotes.map((lote) => lote.id)

describe('elegirPortada sin subastas abiertas', () => {
  it('sin lotes no hay destacado, ni cierres, ni stock, y el conteo es cero', () => {
    expect(elegirPortada([], AHORA)).toEqual({
      abiertas: [],
      destacado: null,
      proximosCierres: [],
      conteo: { abiertas: 0, cierranHoy: 0 },
      enStock: null,
      stock: [],
      masReciente: null,
    })
  })

  it('subastas cerradas o sin fecha no cuentan como abiertas', () => {
    const portada = elegirPortada(
      [subasta('cerrada', '2026-10-08T12:00:00Z'), subasta('sin-fecha', null)],
      AHORA,
    )
    expect(portada.destacado).toBeNull()
    expect(portada.conteo).toEqual({ abiertas: 0, cierranHoy: 0 })
  })

  it('destaca el lote en stock, oficina antes que China aunque China sea destacado', () => {
    const portada = elegirPortada(
      [
        subasta('cerrada', '2026-10-08T12:00:00Z'),
        stock('china', 'china', { destacado: true }),
        stock('oficina', 'oficina'),
      ],
      AHORA,
    )
    expect(portada.enStock?.id).toBe('oficina')
    expect(portada.proximosCierres).toEqual([])
  })

  it('dentro de oficina, primero el destacado y después el más reciente', () => {
    const lotes = [
      stock('vieja', 'oficina', { publicadoEn: '2026-09-01T00:00:00Z' }),
      stock('nueva', 'oficina', { publicadoEn: '2026-10-05T00:00:00Z' }),
    ]
    expect(elegirPortada(lotes, AHORA).enStock?.id).toBe('nueva')

    const conDestacado = [...lotes, stock('marcada', 'oficina', { destacado: true })]
    expect(elegirPortada(conDestacado, AHORA).enStock?.id).toBe('marcada')
  })

  it('sin oficina, cae a China', () => {
    expect(elegirPortada([stock('china', 'china')], AHORA).enStock?.id).toBe('china')
  })

  it('nunca destaca en stock una subasta, aunque sea la única que haya', () => {
    expect(elegirPortada([subasta('sin-fecha', null)], AHORA).enStock).toBeNull()
  })

  it('el stock es todo el inventario sin remate, en el orden en que llegó y sin subastas', () => {
    const portada = elegirPortada(
      [
        stock('china-1', 'china'),
        subasta('abierta', '2026-10-12T15:00:00Z'),
        stock('oficina-1', 'oficina'),
        subasta('cerrada', '2026-10-08T12:00:00Z'),
        stock('china-2', 'china'),
      ],
      AHORA,
    )
    // No se reordena: oficina primero es solo el criterio de `enStock`.
    expect(ids(portada.stock)).toEqual(['china-1', 'oficina-1', 'china-2'])
    expect(portada.enStock?.id).toBe('oficina-1')
  })
})

describe('elegirPortada con subastas abiertas', () => {
  it('una sola: es el destacado y el único cierre; el stock queda de respaldo', () => {
    const portada = elegirPortada(
      [stock('oficina', 'oficina'), subasta('unica', '2026-10-12T15:00:00Z')],
      AHORA,
    )
    expect(portada.destacado?.id).toBe('unica')
    expect(ids(portada.proximosCierres)).toEqual(['unica'])
    expect(portada.conteo.abiertas).toBe(1)
    expect(portada.enStock?.id).toBe('oficina')
  })

  it('varias: ordena por cierre, destaca la primera y manda solo tres al reloj', () => {
    const portada = elegirPortada(
      [
        subasta('d', '2026-10-14T10:00:00Z'),
        subasta('b', '2026-10-11T10:00:00Z'),
        subasta('cerrada', '2026-10-09T21:59:59Z'),
        subasta('a', '2026-10-10T01:00:00Z'),
        subasta('c', '2026-10-12T10:00:00Z'),
        subasta('sin-fecha', null),
      ],
      AHORA,
    )
    expect(ids(portada.abiertas)).toEqual(['a', 'b', 'c', 'd'])
    expect(portada.destacado?.id).toBe('a')
    expect(MAX_PROXIMOS_CIERRES).toBe(3)
    expect(ids(portada.proximosCierres)).toEqual(['a', 'b', 'c'])
    expect(portada.conteo.abiertas).toBe(4)
  })

  it('no muta la lista que recibe', () => {
    const lotes = [subasta('b', '2026-10-12T10:00:00Z'), subasta('a', '2026-10-11T10:00:00Z')]
    elegirPortada(lotes, AHORA)
    expect(ids(lotes)).toEqual(['b', 'a'])
  })

  it('un cierre en este mismo instante ya está cerrado: no es destacado ni cuenta', () => {
    const ahoraIso = new Date(AHORA).toISOString()
    const portada = elegirPortada(
      [subasta('ahora', ahoraIso), subasta('despues', '2026-10-11T10:00:00Z')],
      AHORA,
    )
    expect(portada.destacado?.id).toBe('despues')
    expect(portada.conteo).toEqual({ abiertas: 1, cierranHoy: 0 })
  })

  it('un milisegundo antes del cierre sigue abierta y cierra hoy', () => {
    const portada = elegirPortada([subasta('ya', new Date(AHORA + 1).toISOString())], AHORA)
    expect(portada.destacado?.id).toBe('ya')
    expect(portada.conteo).toEqual({ abiertas: 1, cierranHoy: 1 })
  })

  it('un cierre de mañana es abierto pero no cierra hoy', () => {
    // Sábado 10 a las 09:00 en La Paz.
    const portada = elegirPortada([subasta('manana', '2026-10-10T13:00:00Z')], AHORA)
    expect(portada.conteo).toEqual({ abiertas: 1, cierranHoy: 0 })
  })
})

describe('elegirPortada: «cierra hoy» se cuenta en el día de La Paz, no en el de UTC', () => {
  it('a las 23:00 de La Paz el día UTC ya cambió, y sigue siendo hoy', () => {
    // 2026-10-10T03:00Z es el sábado en UTC y el viernes 9 a las 23:00 en La Paz.
    const portada = elegirPortada([subasta('noche', '2026-10-10T03:00:00Z')], AHORA)
    expect(portada.conteo.cierranHoy).toBe(1)
  })

  it('el último milisegundo del día de La Paz cuenta; el siguiente, no', () => {
    const portada = elegirPortada(
      [
        subasta('ultimo', '2026-10-10T03:59:59.999Z'),
        subasta('medianoche', '2026-10-10T04:00:00.000Z'),
      ],
      AHORA,
    )
    expect(portada.conteo).toEqual({ abiertas: 2, cierranHoy: 1 })
  })

  it('mismo día UTC que ahora pero ya mañana en La Paz: no cierra hoy', () => {
    // Son las 23:30 del viernes en La Paz (03:30Z del sábado). El cierre de las
    // 05:00Z cae el mismo sábado UTC, pero en La Paz es la 01:00 del sábado.
    const tarde = Date.parse('2026-10-10T03:30:00.000Z')
    const portada = elegirPortada([subasta('madrugada', '2026-10-10T05:00:00Z')], tarde)
    expect(portada.conteo).toEqual({ abiertas: 1, cierranHoy: 0 })
  })

  it('el corte coincide con el de la zona America/La_Paz del sistema', () => {
    const fecha = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/La_Paz',
      dateStyle: 'short',
    })
    const cierre = '2026-10-10T03:59:59.999Z'
    expect(fecha.format(new Date(cierre))).toBe(fecha.format(new Date(AHORA)))
    expect(fecha.format(new Date('2026-10-10T04:00:00.000Z'))).not.toBe(
      fecha.format(new Date(AHORA)),
    )
  })
})

describe('elegirPortada: el lote más reciente que no cerró', () => {
  const con = (lote: Lote, publicadoEn: string): Lote => ({ ...lote, publicadoEn })

  it('es el más reciente aunque no sea ni abierta ni stock (una subasta sin fecha)', () => {
    const portada = elegirPortada(
      [
        con(subasta('vieja', null), '2026-09-01T00:00:00Z'),
        con(subasta('nueva', null), '2026-10-05T00:00:00Z'),
      ],
      AHORA,
    )
    expect(portada.masReciente?.id).toBe('nueva')
  })

  it('nunca es una subasta cerrada, aunque sea la publicada más recientemente', () => {
    const portada = elegirPortada(
      [
        con(subasta('cerrada', '2026-10-08T12:00:00Z'), '2026-10-08T00:00:00Z'),
        con(subasta('sin-fecha', null), '2026-09-01T00:00:00Z'),
      ],
      AHORA,
    )
    expect(portada.masReciente?.id).toBe('sin-fecha')
  })

  it('con sólo lotes cerrados no hay más reciente', () => {
    expect(
      elegirPortada([subasta('cerrada', '2026-10-08T12:00:00Z')], AHORA).masReciente,
    ).toBeNull()
  })

  it('un cierre en este mismo instante ya no cuenta', () => {
    const ahora = new Date(AHORA).toISOString()
    expect(elegirPortada([subasta('ahora', ahora)], AHORA).masReciente).toBeNull()
  })
})
