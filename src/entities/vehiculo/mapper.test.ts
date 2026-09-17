import { describe, expect, it } from 'vitest'
import { mapearFilaFaceta, mapearFilaVehiculo, type FilaVehiculo } from './mapper'

function filaBase(origen: string): FilaVehiculo {
  return {
    origen,
    id: 'id-1',
    slug: 'slug-1',
    titulo: 'Título de prueba',
    anio: 2020,
    color: null,
    km: null,
    transmision: null,
    combustible: null,
    carroceria: null,
    traccion: null,
    motor: null,
    cilindros: null,
    tipo: null,
    precio_usd: null,
    precio_hasta_usd: null,
    precio_bob: null,
    precio_bob_hasta: null,
    precio_nota: null,
    valor_mercado_usa_usd: null,
    destacado: false,
    ubicacion: null,
    fecha_subasta: null,
    fin_subasta_utc: null,
    estado_subasta: null,
    banderas_subasta: null,
    dano_principal: null,
    dano_secundario: null,
    codigo_titulo: null,
    enciende_y_anda: null,
    tiene_llave: null,
    nota_subasta: null,
    imagen: null,
    imagenes: null,
    categoria: null,
    descripcion: null,
    condicion: null,
    negociable: null,
    acepta_permuta: null,
    publicado_en: '2026-01-01T00:00:00Z',
    actualizado_en: '2026-01-01T00:00:00Z',
    marca: null,
    modelo: null,
  }
}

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
