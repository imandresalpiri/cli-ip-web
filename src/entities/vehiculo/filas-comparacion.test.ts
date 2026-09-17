import { describe, expect, it } from 'vitest'
import type { VehiculoChina, VehiculoOficina, VehiculoUsa } from './tipos'
import { construirFilasComparacion } from './filas-comparacion'

function vehiculoUsa(campos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    origen: 'usa',
    id: 'id-usa',
    slug: 'slug-usa',
    titulo: 'Corolla 2019',
    anio: 2019,
    color: null,
    km: 58000,
    transmision: null,
    combustible: null,
    carroceria: null,
    traccion: null,
    motor: null,
    cilindros: null,
    tipo: null,
    marca: null,
    modelo: null,
    precioUsd: 21400,
    precioHastaUsd: null,
    precioNota: null,
    destacado: false,
    imagen: null,
    imagenes: ['a.jpg', 'b.jpg'],
    descripcion: null,
    condicion: null,
    publicadoEn: '2026-01-01T00:00:00Z',
    actualizadoEn: '2026-01-01T00:00:00Z',
    precioBob: null,
    precioBobHasta: null,
    categoria: null,
    negociable: null,
    aceptaPermuta: null,
    valorMercadoUsaUsd: null,
    ubicacion: 'Dallas, TX',
    fechaSubasta: null,
    finSubastaUtc: '2026-09-20T00:00:00.000Z',
    estadoSubasta: null,
    banderasSubasta: null,
    danoPrincipal: 'Frontal',
    danoSecundario: 'Lateral',
    codigoTitulo: 'Salvage',
    enciendeYAnda: true,
    tieneLlave: false,
    notaSubasta: null,
    ...campos,
  }
}

function vehiculoChina(campos: Partial<VehiculoChina> = {}): VehiculoChina {
  return {
    origen: 'china',
    id: 'id-china',
    slug: 'slug-china',
    titulo: 'BYD Song Plus',
    anio: 2023,
    color: null,
    km: null,
    transmision: null,
    combustible: null,
    carroceria: null,
    traccion: null,
    motor: null,
    cilindros: null,
    tipo: null,
    marca: null,
    modelo: null,
    precioUsd: 24000,
    precioHastaUsd: null,
    precioNota: null,
    destacado: false,
    imagen: null,
    imagenes: [],
    descripcion: null,
    condicion: null,
    publicadoEn: '2026-01-01T00:00:00Z',
    actualizadoEn: '2026-01-01T00:00:00Z',
    precioBob: null,
    precioBobHasta: null,
    categoria: null,
    negociable: null,
    aceptaPermuta: null,
    valorMercadoUsaUsd: null,
    ubicacion: null,
    fechaSubasta: null,
    finSubastaUtc: null,
    estadoSubasta: null,
    banderasSubasta: null,
    danoPrincipal: null,
    danoSecundario: null,
    codigoTitulo: null,
    enciendeYAnda: null,
    tieneLlave: null,
    notaSubasta: null,
    ...campos,
  }
}

function vehiculoOficina(campos: Partial<VehiculoOficina> = {}): VehiculoOficina {
  return {
    ...vehiculoChina(),
    origen: 'oficina',
    id: 'id-oficina',
    slug: 'slug-oficina',
    categoria: null,
    ubicacion: 'Santa Cruz',
    negociable: true,
    aceptaPermuta: false,
    ...campos,
  }
}

const AHORA_MS = new Date('2026-09-19T00:00:00.000Z').getTime()

describe('construirFilasComparacion', () => {
  it('devuelve las doce filas en orden fijo', () => {
    const filas = construirFilasComparacion([vehiculoUsa()], AHORA_MS)
    expect(filas.map((f) => f.etiqueta)).toEqual([
      'Origen',
      'Año',
      'Kilometraje',
      'Daño principal',
      'Daño secundario',
      'Código de título',
      'Enciende y anda',
      'Tiene llave',
      'Ubicación',
      'Cierre del lote',
      'Fotos publicadas',
      'Rango puesto en Bolivia',
    ])
  })

  it('dos lotes usa idénticos en todo coinciden en cada fila', () => {
    const filas = construirFilasComparacion([vehiculoUsa(), vehiculoUsa()], AHORA_MS)
    expect(filas.every((f) => f.coincide)).toBe(true)
  })

  it('usa + china: al menos un lote tiene el dato, la fila de daño se conserva con su —', () => {
    const filas = construirFilasComparacion([vehiculoUsa(), vehiculoChina()], AHORA_MS)
    const dano = filas.find((f) => f.etiqueta === 'Daño principal')!
    expect(dano.valores).toEqual(['Frontal', '—'])
    expect(dano.coincide).toBe(false)
  })

  it('china + oficina: ningún lote tiene el dato, las filas de subasta se ocultan', () => {
    const filas = construirFilasComparacion([vehiculoChina(), vehiculoOficina()], AHORA_MS)
    const etiquetas = filas.map((f) => f.etiqueta)
    for (const etiqueta of [
      'Daño principal',
      'Daño secundario',
      'Código de título',
      'Enciende y anda',
      'Tiene llave',
    ]) {
      expect(etiquetas).not.toContain(etiqueta)
    }
  })

  it('ubicación difiere entre china (sin dato) y oficina (con dato)', () => {
    const filas = construirFilasComparacion([vehiculoChina(), vehiculoOficina()], AHORA_MS)
    const ubicacion = filas.find((f) => f.etiqueta === 'Ubicación')!
    expect(ubicacion.valores).toEqual(['—', 'Santa Cruz'])
    expect(ubicacion.coincide).toBe(false)
  })

  it('cierre del lote: usa con subasta futura muestra tiempo restante, china/oficina "Stock"', () => {
    const filas = construirFilasComparacion(
      [vehiculoUsa(), vehiculoChina(), vehiculoOficina()],
      AHORA_MS,
    )
    const cierre = filas.find((f) => f.etiqueta === 'Cierre del lote')!
    expect(cierre.valores[1]).toBe('Stock')
    expect(cierre.valores[2]).toBe('Stock')
    expect(cierre.valores[0]).not.toBe('—')
  })

  it('fotos publicadas cuenta imagenes.length, incluido cero', () => {
    const filas = construirFilasComparacion([vehiculoUsa(), vehiculoChina()], AHORA_MS)
    const fotos = filas.find((f) => f.etiqueta === 'Fotos publicadas')!
    expect(fotos.valores).toEqual(['2 fotos', '0 fotos'])
  })

  it('rango puesto en bolivia usa formatearPrecioUsd', () => {
    const filas = construirFilasComparacion([vehiculoUsa({ precioUsd: null })], AHORA_MS)
    const precio = filas.find((f) => f.etiqueta === 'Rango puesto en Bolivia')!
    expect(precio.valores).toEqual(['Consultar precio'])
  })

  it('rango puesto en bolivia usa precioHastaUsd cuando viene, no el margen del precio único', () => {
    const filas = construirFilasComparacion(
      [vehiculoUsa({ precioUsd: 18000, precioHastaUsd: 22000 })],
      AHORA_MS,
    )
    const precio = filas.find((f) => f.etiqueta === 'Rango puesto en Bolivia')!
    expect(precio.valores).toEqual(['$us 18.000 – 22.000'])
  })

  it('acepta un solo vehículo (todas las filas coinciden consigo mismas)', () => {
    const filas = construirFilasComparacion([vehiculoUsa()], AHORA_MS)
    expect(filas.every((f) => f.coincide)).toBe(true)
  })
})
