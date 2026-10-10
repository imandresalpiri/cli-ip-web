import { describe, expect, it } from 'vitest'
import { vehiculoOficina, vehiculoUsa } from './filas-comparacion.fixtures'
import { MAX_FILAS_TABLERO, tableroSubastas } from './tablero-subastas'

// 18:00 del viernes 9 de octubre en La Paz.
const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const HOY_2130 = '2026-10-10T01:30:00.000Z'
const MANANA_0900 = '2026-10-10T13:00:00.000Z'
const DOMINGO = '2026-10-11T04:09:00.000Z'

describe('tableroSubastas: qué entra y en qué orden', () => {
  it('solo las subastas abiertas, ordenadas por cierre', () => {
    const tablero = tableroSubastas(
      [
        vehiculoUsa({ id: 'c', finSubastaUtc: DOMINGO }),
        vehiculoOficina({ id: 'oficina' }),
        vehiculoUsa({ id: 'cerrada', finSubastaUtc: '2026-10-09T21:00:00.000Z' }),
        vehiculoUsa({ id: 'a', finSubastaUtc: HOY_2130 }),
        vehiculoUsa({ id: 'sin-fecha', finSubastaUtc: null }),
        vehiculoUsa({ id: 'b', finSubastaUtc: MANANA_0900 }),
      ],
      AHORA,
    )
    expect(tablero.filas.map((fila) => fila.id)).toEqual(['a', 'b', 'c'])
    expect(tablero).toMatchObject({ total: 3, cierranHoy: 1, hayMas: false })
  })

  it('sin subastas abiertas no hay filas', () => {
    expect(tableroSubastas([vehiculoOficina()], AHORA)).toEqual({
      filas: [],
      total: 0,
      cierranHoy: 0,
      hayMas: false,
    })
  })

  it('como máximo ocho filas; el total y «cierran hoy» cuentan todas', () => {
    const lotes = Array.from({ length: 11 }, (_, i) =>
      vehiculoUsa({
        id: `lote-${i.toString()}`,
        finSubastaUtc: new Date(AHORA + (i + 1) * 20 * 60 * 1000).toISOString(),
      }),
    )
    const tablero = tableroSubastas(lotes, AHORA)
    expect(MAX_FILAS_TABLERO).toBe(8)
    expect(tablero.filas).toHaveLength(8)
    expect(tablero.filas[0]?.id).toBe('lote-0')
    expect(tablero).toMatchObject({ total: 11, cierranHoy: 11, hayMas: true })
  })

  it('con ocho justas no hay «más»', () => {
    const lotes = Array.from({ length: 8 }, (_, i) =>
      vehiculoUsa({ id: `l${i.toString()}`, finSubastaUtc: MANANA_0900 }),
    )
    expect(tableroSubastas(lotes, AHORA).hayMas).toBe(false)
  })
})

describe('tableroSubastas: cada fila', () => {
  it('cierra hoy: hora de La Paz, «Hoy» y la marca', () => {
    const [fila] = tableroSubastas([vehiculoUsa({ finSubastaUtc: HOY_2130 })], AHORA).filas
    expect(fila).toMatchObject({ hora: '21:30', dia: 'Hoy', cierraHoy: true, cierreIso: HOY_2130 })
  })

  it('no cierra hoy: «Mañana» o la fecha, sin la marca', () => {
    const { filas } = tableroSubastas(
      [
        vehiculoUsa({ id: 'm', finSubastaUtc: MANANA_0900 }),
        vehiculoUsa({ finSubastaUtc: DOMINGO }),
      ],
      AHORA,
    )
    expect(filas[0]).toMatchObject({ hora: '09:00', dia: 'Mañana', cierraHoy: false })
    expect(filas[1]).toMatchObject({ hora: '00:09', dia: 'dom 11 oct', cierraHoy: false })
  })

  it('redacta vehículo, daño, título, condición y precio en rango', () => {
    const [fila] = tableroSubastas(
      [
        vehiculoUsa({
          titulo: 'Toyota Tacoma',
          slug: 'tacoma',
          anio: 2019,
          ubicacion: 'Houston, TX',
          finSubastaUtc: HOY_2130,
          danoPrincipal: 'Front End',
          codigoTitulo: 'SALVAGE',
          enciendeYAnda: true,
          tieneLlave: false,
        }),
      ],
      AHORA,
    ).filas
    expect(fila).toMatchObject({
      origen: 'usa',
      slug: 'tacoma',
      titulo: 'Toyota Tacoma',
      detalle: '2019 · Houston, TX',
      dano: 'Front End',
      codigoTitulo: 'SALVAGE',
      condiciones: [
        { estado: 'si', texto: '✓ Anda' },
        { estado: 'no', texto: '✕ Sin llave' },
      ],
      precio: '$us 19.300 – 24.000',
    })
  })
})

describe('tableroSubastas: datos que faltan', () => {
  it('sin dato de daño, título ni condición: nulos y un solo «Sin dato», nunca un guion', () => {
    const [fila] = tableroSubastas(
      [
        vehiculoUsa({
          finSubastaUtc: HOY_2130,
          danoPrincipal: null,
          codigoTitulo: '  ',
          enciendeYAnda: null,
          tieneLlave: null,
          anio: null,
          ubicacion: null,
          precioUsd: null,
        }),
      ],
      AHORA,
    ).filas
    expect(fila).toMatchObject({
      dano: null,
      codigoTitulo: null,
      condiciones: [{ estado: 'sin-dato', texto: 'Sin dato' }],
      detalle: null,
      precio: 'Consultar precio',
    })
  })

  it('con un solo dato de condición, el otro dice de qué falta el dato', () => {
    const [fila] = tableroSubastas(
      [vehiculoUsa({ finSubastaUtc: HOY_2130, enciendeYAnda: false, tieneLlave: null })],
      AHORA,
    ).filas
    expect(fila?.condiciones).toEqual([
      { estado: 'no', texto: '✕ No enciende' },
      { estado: 'sin-dato', texto: 'Llave: sin dato' },
    ])
  })
})
