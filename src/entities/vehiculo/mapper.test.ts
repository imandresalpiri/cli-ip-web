import { describe, expect, it } from 'vitest'
import { formatearPrecioBob, formatearPrecioUsd } from '@/shared/precio'
import { mapearFilaFaceta, mapearFilaVehiculo } from './mapper'
import { filaBase } from './mapper.fixtures'

describe('mapearFilaVehiculo', () => {
  it('mapea una fila de usa con los campos específicos de subasta', () => {
    const vehiculo = mapearFilaVehiculo({
      ...filaBase('usa'),
      fin_subasta_utc: '2026-01-05T18:00:00Z',
    })
    if (vehiculo.origen !== 'usa') throw new Error('esperaba origen usa')
    expect(vehiculo.finSubastaUtc).toBe('2026-01-05T18:00:00Z')
    expect(vehiculo.categoria).toBeNull()
  })

  it('mapea una fila de china sin campos de subasta', () => {
    const vehiculo = mapearFilaVehiculo({ ...filaBase('china'), categoria: 'SUV' })
    if (vehiculo.origen !== 'china') throw new Error('esperaba origen china')
    expect(vehiculo.categoria).toBe('SUV')
    expect(vehiculo.finSubastaUtc).toBeNull()
  })

  it('mapea una fila de oficina con negociable y permuta', () => {
    const vehiculo = mapearFilaVehiculo({
      ...filaBase('oficina'),
      negociable: true,
      acepta_permuta: false,
      precio_bob: 150000,
    })
    if (vehiculo.origen !== 'oficina') throw new Error('esperaba origen oficina')
    expect(vehiculo.negociable).toBe(true)
    expect(vehiculo.aceptaPermuta).toBe(false)
    expect(vehiculo.precioBob).toBe(150000)
  })

  it('mapea precio_bob en los tres orígenes, ya no solo en oficina', () => {
    for (const origen of ['usa', 'china', 'oficina']) {
      const vehiculo = mapearFilaVehiculo({ ...filaBase(origen), precio_bob: 150000 })
      expect(vehiculo.precioBob).toBe(150000)
    }
  })

  it('mapea precio_hasta_usd y precio_bob_hasta, el techo del rango', () => {
    const vehiculo = mapearFilaVehiculo({
      ...filaBase('oficina'),
      precio_usd: 18000,
      precio_hasta_usd: 22000,
      precio_bob: 128000,
      precio_bob_hasta: 149000,
    })
    expect(vehiculo.precioHastaUsd).toBe(22000)
    expect(vehiculo.precioBobHasta).toBe(149000)
  })

  it('precio_hasta_usd null (show_price_ranges apagado) se mapea tal cual, sin inventar un techo', () => {
    const vehiculo = mapearFilaVehiculo({ ...filaBase('usa'), precio_usd: 21400 })
    expect(vehiculo.precioHastaUsd).toBeNull()
  })

  it('nunca deja imagenes en null', () => {
    const vehiculo = mapearFilaVehiculo({ ...filaBase('usa'), imagenes: null })
    expect(vehiculo.imagenes).toEqual([])
  })

  it('lanza ante un origen desconocido', () => {
    expect(() => mapearFilaVehiculo(filaBase('bolivia'))).toThrow()
  })
})

describe('mapearFilaVehiculo — precio por origen', () => {
  describe.each(['usa', 'china', 'oficina'] as const)('precio de %s', (origen) => {
    it('con holgura 0 (hasta = desde) llega un solo número en dólares y en bolivianos', () => {
      const vehiculo = mapearFilaVehiculo({
        ...filaBase(origen),
        precio_usd: 14500,
        precio_hasta_usd: 14500,
        precio_bob: 100920,
        precio_bob_hasta: 100920,
      })
      expect(formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)).toBe('$us 14.500')
      expect(formatearPrecioBob(vehiculo.precioBob, vehiculo.precioBobHasta)).toBe('Bs 100.920')
    })

    it('con holgura mayor que 0 llega el rango', () => {
      const vehiculo = mapearFilaVehiculo({
        ...filaBase(origen),
        precio_usd: 14500,
        precio_hasta_usd: 16800,
        precio_bob: 100920,
        precio_bob_hasta: 116900,
      })
      expect(formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)).toBe(
        '$us 14.500 – 16.800',
      )
      expect(formatearPrecioBob(vehiculo.precioBob, vehiculo.precioBobHasta)).toBe(
        'Bs 100.920 – 116.900',
      )
    })

    it('con techo NULL cae al respaldo −10/+12', () => {
      const vehiculo = mapearFilaVehiculo({ ...filaBase(origen), precio_usd: 21400 })
      expect(formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)).toBe(
        '$us 19.300 – 24.000',
      )
    })
  })
})

describe('mapearFilaFaceta', () => {
  it('mapea titulo y modelo, que el buscador necesita y ninguna faceta con casillas usaba antes', () => {
    const fila = mapearFilaFaceta({
      origen: 'usa',
      titulo: 'Toyota Corolla 2019',
      marca: 'Toyota',
      modelo: 'Corolla',
      carroceria: 'Sedán',
      dano_principal: null,
      codigo_titulo: null,
      enciende_y_anda: true,
      tiene_llave: null,
    })
    expect(fila.titulo).toBe('Toyota Corolla 2019')
    expect(fila.modelo).toBe('Corolla')
  })

  it('lanza ante un origen desconocido', () => {
    expect(() =>
      mapearFilaFaceta({
        origen: 'bolivia',
        titulo: null,
        marca: null,
        modelo: null,
        carroceria: null,
        dano_principal: null,
        codigo_titulo: null,
        enciende_y_anda: null,
        tiene_llave: null,
      }),
    ).toThrow()
  })
})
