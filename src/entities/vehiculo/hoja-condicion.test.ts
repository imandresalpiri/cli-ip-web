import { describe, expect, it } from 'vitest'
import { vehiculoChina, vehiculoOficina, vehiculoUsa } from './filas-comparacion.fixtures'
import { type HojaCondicion, hojaCondicion, selloHoja } from './hoja-condicion'

// Viernes 9 de octubre de 2026, 18:00 en La Paz (UTC−4).
const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const enHoras = (horas: number) => new Date(AHORA + horas * 3_600_000).toISOString()

function valores(hoja: HojaCondicion): Record<string, string | null> {
  return Object.fromEntries(hoja.celdas.map((celda) => [celda.etiqueta, celda.valor]))
}

function tonos(hoja: HojaCondicion): Record<string, string> {
  return Object.fromEntries(hoja.celdas.map((celda) => [celda.clave, celda.tono]))
}

const USA_COMPLETO = vehiculoUsa({
  anio: 2019,
  km: 102699,
  transmision: 'automatic',
  traccion: '4WD',
  motor: '2.4L I4',
  ubicacion: 'FL - Miami',
  danoPrincipal: 'All Over',
  danoSecundario: 'Undercarriage',
  codigoTitulo: 'SALVAGE',
  enciendeYAnda: true,
  tieneLlave: false,
  valorMercadoUsaUsd: 25400,
  precioUsd: 17800,
})

describe('hojaCondicion — celdas de una subasta de EE. UU.', () => {
  const completo = USA_COMPLETO

  it('lleva las seis celdas de condición, siempre en el mismo orden', () => {
    expect(hojaCondicion(completo).celdas.map((celda) => celda.etiqueta)).toEqual([
      'Daño principal',
      'Daño secundario',
      'Código de título',
      'Enciende y anda',
      'Tiene llave',
      'Motor',
    ])
  })

  it('cada celda dice el dato real, y la condición lleva marca y texto', () => {
    const hoja = hojaCondicion(completo)
    expect(valores(hoja)).toEqual({
      'Daño principal': 'All Over',
      'Daño secundario': 'Undercarriage',
      'Código de título': 'SALVAGE',
      'Enciende y anda': '✓ Enciende y anda',
      'Tiene llave': '✕ Sin llave',
      Motor: '2.4L I4',
    })
    expect(tonos(hoja)).toMatchObject({
      'codigo-titulo': 'titulo',
      enciende: 'si',
      llave: 'no',
      motor: 'texto',
    })
  })

  it('dice que no enciende y que tiene llave cuando es así', () => {
    const hoja = hojaCondicion(vehiculoUsa({ enciendeYAnda: false, tieneLlave: true }))
    expect(valores(hoja)).toMatchObject({
      'Enciende y anda': '✕ No enciende',
      'Tiene llave': '✓ Con llave',
    })
    expect(tonos(hoja)).toMatchObject({ enciende: 'no', llave: 'si' })
  })

  it.each([
    ['Daño principal', { danoPrincipal: null }],
    ['Daño principal', { danoPrincipal: '   ' }],
    ['Daño secundario', { danoSecundario: null }],
    ['Código de título', { codigoTitulo: null }],
    ['Enciende y anda', { enciendeYAnda: null }],
    ['Tiene llave', { tieneLlave: null }],
    ['Motor', { motor: null }],
  ] as const)('«%s» ausente queda sin dato, y la celda no desaparece', (etiqueta, campos) => {
    const hoja = hojaCondicion(vehiculoUsa({ ...completo, ...campos }))
    expect(hoja.celdas).toHaveLength(6)
    expect(valores(hoja)[etiqueta]).toBeNull()
    expect(hoja.celdas.find((celda) => celda.etiqueta === etiqueta)?.tono).toBe('texto')
  })
})

describe('hojaCondicion — cabecera y precio de una subasta de EE. UU.', () => {
  const completo = USA_COMPLETO

  it('el contexto dice el origen y la sede; sin sede, solo el origen', () => {
    expect(hojaCondicion(completo).contexto).toBe('Subasta EE. UU. · FL - Miami')
    expect(hojaCondicion(vehiculoUsa({ ubicacion: null })).contexto).toBe('Subasta EE. UU.')
  })

  it('la línea de datos junta año, kilometraje, transmisión y tracción, lo que haya', () => {
    expect(hojaCondicion(completo).meta).toBe('2019 · 102.699 km · Automática · 4WD')
    expect(hojaCondicion(vehiculoUsa({ anio: null, km: 58000 })).meta).toBe('58.000 km')
    expect(hojaCondicion(vehiculoUsa({ anio: null, km: null })).meta).toBeNull()
  })

  it('el valor de mercado va rotulado aparte, y el precio es un rango', () => {
    const hoja = hojaCondicion(completo)
    expect(hoja.referencia).toEqual({
      etiqueta: 'Valor de mercado en EE. UU.',
      valor: '$us 25.400',
    })
    expect(hoja.precio).toBe('$us 16.000 – 19.900')
  })

  it('sin valor de mercado no hay referencia; sin precio dice «Consultar precio»', () => {
    const hoja = hojaCondicion(vehiculoUsa({ valorMercadoUsaUsd: null, precioUsd: null }))
    expect(hoja.referencia).toBeNull()
    expect(hoja.precio).toBe('Consultar precio')
  })

  it('con techo publicado muestra el rango real, y la nota de precio cuando viene', () => {
    const hoja = hojaCondicion(
      vehiculoUsa({ precioUsd: 18000, precioHastaUsd: 22000, precioNota: ' Precio estimado ' }),
    )
    expect(hoja.precio).toBe('$us 18.000 – 22.000')
    expect(hoja.precioNota).toBe('Precio estimado')
  })
})

describe('hojaCondicion — unidad en oficina', () => {
  const completo = vehiculoOficina({
    anio: 2023,
    km: 8000,
    transmision: 'automatic',
    combustible: 'gasoline',
    traccion: 'AWD',
    carroceria: 'SUV',
    color: 'Negro',
    negociable: true,
    aceptaPermuta: false,
  })

  it('cambia las celdas por las de su origen: ficha técnica, negociable y permuta', () => {
    expect(valores(hojaCondicion(completo))).toEqual({
      Kilometraje: '8.000 km',
      Transmisión: 'Automática',
      Combustible: 'Gasolina',
      Tracción: 'AWD',
      Negociable: 'Sí',
      'Acepta permuta': 'No',
    })
  })

  it('no arrastra ninguna celda de subasta', () => {
    const etiquetas = hojaCondicion(completo).celdas.map((celda) => celda.etiqueta)
    expect(etiquetas).not.toContain('Daño principal')
    expect(etiquetas).not.toContain('Código de título')
    expect(etiquetas).not.toContain('Tiene llave')
  })

  it.each([
    ['Kilometraje', { km: null }],
    ['Transmisión', { transmision: null }],
    ['Combustible', { combustible: '' }],
    ['Tracción', { traccion: null }],
    ['Negociable', { negociable: null }],
    ['Acepta permuta', { aceptaPermuta: null }],
  ] as const)('«%s» ausente queda sin dato, y la celda no desaparece', (etiqueta, campos) => {
    const hoja = hojaCondicion(vehiculoOficina({ ...completo, ...campos }))
    expect(hoja.celdas).toHaveLength(6)
    expect(valores(hoja)[etiqueta]).toBeNull()
  })

  it('el contexto afirma la disponibilidad, y la línea de datos no repite la ciudad', () => {
    const hoja = hojaCondicion(completo)
    expect(hoja.contexto).toBe('Oficina · Disponible')
    expect(hoja.meta).toBe('2023 · SUV · Negro')
    expect(hoja.referencia).toBeNull()
  })
})

describe('hojaCondicion — catálogo China', () => {
  const completo = vehiculoChina({
    anio: 2026,
    condicion: 'new',
    transmision: 'other',
    combustible: 'electric',
    traccion: 'Delantera',
    motor: 'Dual Motor',
    categoria: 'SUV y camionetas',
    carroceria: 'Crossover',
  })

  it('una unidad nueva dice 0 km, y lleva motor y categoría', () => {
    expect(valores(hojaCondicion(completo))).toEqual({
      Kilometraje: '0 km',
      Transmisión: 'Otra',
      Combustible: 'Eléctrico',
      Tracción: 'Delantera',
      Motor: 'Dual Motor',
      Categoría: 'SUV y camionetas',
    })
  })

  it('una unidad usada sin kilometraje no inventa uno', () => {
    expect(
      valores(hojaCondicion(vehiculoChina({ condicion: 'used', km: null })))['Kilometraje'],
    ).toBe(null)
  })

  it.each([
    ['Transmisión', { transmision: null }],
    ['Combustible', { combustible: null }],
    ['Tracción', { traccion: null }],
    ['Motor', { motor: null }],
    ['Categoría', { categoria: null }],
  ] as const)('«%s» ausente queda sin dato, y la celda no desaparece', (etiqueta, campos) => {
    const hoja = hojaCondicion(vehiculoChina({ ...completo, ...campos }))
    expect(hoja.celdas).toHaveLength(6)
    expect(valores(hoja)[etiqueta]).toBeNull()
  })

  it('el contexto dice 0 km solo si la unidad es nueva', () => {
    expect(hojaCondicion(completo).contexto).toBe('Catálogo China · 0 km')
    expect(hojaCondicion(vehiculoChina({ condicion: 'used' })).contexto).toBe('Catálogo China')
    expect(hojaCondicion(completo).meta).toBe('2026 · Crossover')
  })
})

describe('selloHoja', () => {
  it('una subasta que cierra hoy dice cuánto falta, con el cálculo del badge de cierre', () => {
    const sello = selloHoja(vehiculoUsa({ finSubastaUtc: enHoras(3.2) }), AHORA)
    expect(sello).toMatchObject({
      tono: 'rojo',
      rotulo: 'Cierra hoy',
      valor: '3h 12m',
      esHora: false,
    })
    expect(sello.cierreIso).toBe(enHoras(3.2))
  })

  it('«hoy» es el día de La Paz: a las 23:30 de allá todavía cierra hoy', () => {
    // 18:00 + 5,5 h = 23:30 del viernes en La Paz (03:30 UTC del sábado).
    expect(selloHoja(vehiculoUsa({ finSubastaUtc: enHoras(5.5) }), AHORA)).toMatchObject({
      rotulo: 'Cierra hoy',
      valor: '5h 30m',
    })
  })

  it('si cierra mañana dice «mañana» y la hora de La Paz', () => {
    // 18:00 + 8 h = 02:00 del sábado en La Paz.
    expect(selloHoja(vehiculoUsa({ finSubastaUtc: enHoras(8) }), AHORA)).toMatchObject({
      tono: 'rojo',
      rotulo: 'Cierra mañana',
      valor: '02:00',
      esHora: true,
    })
  })

  it('más adelante dice el día y la hora de La Paz, no una cuenta regresiva', () => {
    // 18:00 del viernes + 31 h 42 min = 01:42 del domingo 11.
    expect(selloHoja(vehiculoUsa({ finSubastaUtc: enHoras(31.7) }), AHORA)).toMatchObject({
      tono: 'rojo',
      rotulo: 'Cierra dom 11 oct',
      valor: '01:42',
      esHora: true,
    })
  })

  it('una subasta ya cerrada o sin fecha no lleva sello rojo ni contador en cero', () => {
    expect(selloHoja(vehiculoUsa({ finSubastaUtc: enHoras(-1) }), AHORA)).toMatchObject({
      tono: 'neutro',
      rotulo: 'Subasta',
      valor: 'Cerrada',
      cierreIso: null,
    })
    expect(selloHoja(vehiculoUsa({ finSubastaUtc: null }), AHORA)).toMatchObject({
      tono: 'neutro',
      valor: 'Sin fecha',
    })
  })

  it('una unidad en oficina dice dónde está; sin ciudad, solo «En oficina»', () => {
    expect(selloHoja(vehiculoOficina({ ubicacion: 'Santa Cruz' }), AHORA)).toMatchObject({
      tono: 'verde',
      rotulo: 'En oficina',
      valor: 'Santa Cruz',
      cierreIso: null,
    })
    expect(selloHoja(vehiculoOficina({ ubicacion: null }), AHORA)).toMatchObject({
      tono: 'verde',
      rotulo: 'En oficina',
      valor: null,
    })
  })

  it('una unidad de catálogo China dice «A pedido · China»', () => {
    expect(selloHoja(vehiculoChina(), AHORA)).toMatchObject({
      tono: 'verde',
      rotulo: 'A pedido',
      valor: 'China',
    })
  })
})
