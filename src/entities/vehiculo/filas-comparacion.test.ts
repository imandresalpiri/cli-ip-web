import { describe, expect, it } from 'vitest'
import type { Vehiculo } from './tipos'
import {
  construirSeccionesComparacion,
  NO_APLICA,
  SIN_DATO,
  type FilaComparacion,
} from './filas-comparacion'
import { vehiculoChina, vehiculoOficina, vehiculoUsa } from './filas-comparacion.fixtures'

// 2026-09-19T00:00Z son las 20:00 del 18 en La Paz (UTC−4): «hoy» termina a las 03:59:59.999Z.
const AHORA_MS = new Date('2026-09-19T00:00:00.000Z').getTime()

function filaDe(vehiculos: Vehiculo[], etiqueta: string): FilaComparacion | undefined {
  return construirSeccionesComparacion(vehiculos, AHORA_MS)
    .flatMap((seccion) => seccion.filas)
    .find((fila) => fila.etiqueta === etiqueta)
}

function textos(fila: FilaComparacion | undefined): string[] {
  return fila?.celdas.map((celda) => celda.texto) ?? []
}

function titulos(vehiculos: Vehiculo[]): string[] {
  return construirSeccionesComparacion(vehiculos, AHORA_MS).map((seccion) => seccion.titulo)
}

describe('construirSeccionesComparacion — estructura', () => {
  it('usa + oficina: las cuatro secciones, en el orden de E.1', () => {
    expect(titulos([vehiculoUsa(), vehiculoOficina()])).toEqual([
      'Precio',
      'Disponibilidad',
      'Vehículo',
      'Condición de subasta',
    ])
  })

  it('las filas de cada sección salen en orden fijo, y «Fotos publicadas» ya no es fila', () => {
    const secciones = construirSeccionesComparacion(
      [
        vehiculoUsa({
          valorMercadoUsaUsd: 25000,
          precioNota: 'Incluye flete',
          transmision: 'automatic',
          combustible: 'Gasolina',
          traccion: 'AWD',
          motor: '2.5L I4',
        }),
        vehiculoOficina(),
      ],
      AHORA_MS,
    )
    expect(secciones.map((s) => [s.titulo, s.filas.map((f) => f.etiqueta)] as const)).toEqual([
      ['Precio', ['Puesto en Bolivia', 'Valor de mercado en EE. UU.', 'Nota de precio']],
      ['Disponibilidad', ['Origen', 'Estado', 'Ubicación']],
      ['Vehículo', ['Año', 'Kilometraje', 'Transmisión', 'Combustible', 'Tracción', 'Motor']],
      [
        'Condición de subasta',
        ['Daño principal', 'Daño secundario', 'Código de título', 'Enciende y anda', 'Tiene llave'],
      ],
    ])
  })

  it('el precio vive solo en la sección Precio y es su ancla', () => {
    const secciones = construirSeccionesComparacion([vehiculoUsa(), vehiculoOficina()], AHORA_MS)
    const conAncla = secciones.flatMap((s) => s.filas.map((f) => [s.titulo, f] as const))
    const anclas = conAncla.filter(([, fila]) => fila.ancla)
    expect(anclas.map(([titulo, fila]) => [titulo, fila.etiqueta])).toEqual([
      ['Precio', 'Puesto en Bolivia'],
    ])
    const fueraDePrecio = secciones
      .filter((s) => s.titulo !== 'Precio')
      .flatMap((s) => s.filas.flatMap((f) => f.celdas.map((c) => c.texto)))
    expect(
      fueraDePrecio.some((texto) => texto.includes('$us') || texto === 'Consultar precio'),
    ).toBe(false)
  })

  it('con un lote de subasta, la sección de condición aparece; sin ninguno, no', () => {
    expect(titulos([vehiculoUsa(), vehiculoChina()])).toContain('Condición de subasta')
    expect(titulos([vehiculoChina(), vehiculoOficina()])).not.toContain('Condición de subasta')
  })

  it('una sección cuyas filas se ocultaron todas se oculta entera', () => {
    // Dos lotes usa sin ningún dato de condición: la sección no tiene nada que comparar.
    const sinCondicion = {
      danoPrincipal: null,
      danoSecundario: null,
      codigoTitulo: null,
      enciendeYAnda: null,
      tieneLlave: null,
    }
    expect(
      titulos([vehiculoUsa(sinCondicion), vehiculoUsa({ ...sinCondicion, id: 'otro' })]),
    ).not.toContain('Condición de subasta')
  })
})

describe('construirSeccionesComparacion — «No aplica» contra «Sin dato»', () => {
  it('daño principal: usa con dato, china «No aplica» (estructural)', () => {
    const fila = filaDe([vehiculoUsa(), vehiculoChina()], 'Daño principal')
    expect(textos(fila)).toEqual(['Frontal', NO_APLICA])
    expect(fila?.celdas.map((c) => c.tipo)).toEqual(['valor', 'no-aplica'])
    expect(fila?.coincide).toBe(false)
  })

  it('daño principal: usa sin dato es «Sin dato», no «No aplica»', () => {
    const fila = filaDe(
      [vehiculoUsa(), vehiculoUsa({ id: 'otro', danoPrincipal: null }), vehiculoOficina()],
      'Daño principal',
    )
    expect(textos(fila)).toEqual(['Frontal', SIN_DATO, NO_APLICA])
    expect(fila?.celdas.map((c) => c.tipo)).toEqual(['valor', 'sin-dato', 'no-aplica'])
  })

  it('«Sin dato» y «No aplica» no son una coincidencia entre sí', () => {
    const fila = filaDe(
      [vehiculoUsa({ danoSecundario: null }), vehiculoChina(), vehiculoUsa({ id: 'c' })],
      'Daño secundario',
    )
    expect(fila?.coincide).toBe(false)
  })

  it('ubicación: china «No aplica», oficina con ciudad, usa con patio', () => {
    const fila = filaDe([vehiculoChina(), vehiculoOficina(), vehiculoUsa()], 'Ubicación')
    expect(textos(fila)).toEqual([NO_APLICA, 'Santa Cruz', 'Dallas, TX'])
  })

  it('ubicación: oficina sin ciudad es «Sin dato»', () => {
    const fila = filaDe([vehiculoOficina({ ubicacion: null }), vehiculoUsa()], 'Ubicación')
    expect(textos(fila)).toEqual([SIN_DATO, 'Dallas, TX'])
  })

  it('valor de mercado: solo usa lo tiene; china y oficina «No aplica», usa vacío «Sin dato»', () => {
    const fila = filaDe(
      [
        vehiculoUsa({ valorMercadoUsaUsd: 25000 }),
        vehiculoUsa({ id: 'b', valorMercadoUsaUsd: null }),
        vehiculoChina(),
      ],
      'Valor de mercado en EE. UU.',
    )
    expect(textos(fila)).toEqual(['$us 25.000', SIN_DATO, NO_APLICA])
  })

  it('una fila donde todos dicen «No aplica» se oculta, igual que una toda en «Sin dato»', () => {
    const lotes = [vehiculoChina(), vehiculoOficina()]
    for (const etiqueta of [
      'Daño principal',
      'Daño secundario',
      'Código de título',
      'Enciende y anda',
      'Tiene llave',
      'Valor de mercado en EE. UU.',
    ]) {
      expect(filaDe(lotes, etiqueta)).toBeUndefined()
    }
    // Todos corresponden pero ninguno trae el dato: también fuera.
    expect(filaDe(lotes, 'Tracción')).toBeUndefined()
    expect(filaDe(lotes, 'Motor')).toBeUndefined()
  })

  it('una fila mezcla de «No aplica» y «Sin dato» sin ningún valor también se oculta', () => {
    const lotes = [vehiculoUsa({ danoPrincipal: null }), vehiculoChina()]
    expect(filaDe(lotes, 'Daño principal')).toBeUndefined()
  })

  it('si al menos un lote tiene el dato, la fila se queda con sus huecos', () => {
    const fila = filaDe([vehiculoUsa(), vehiculoOficina()], 'Enciende y anda')
    expect(textos(fila)).toEqual(['Sí', NO_APLICA])
  })
})

describe('construirSeccionesComparacion — campos técnicos', () => {
  it('transmisión y combustible llegan traducidos, nunca el valor crudo del CRM', () => {
    const lotes = [
      vehiculoUsa({ transmision: 'automatic', combustible: 'gasoline' }),
      vehiculoOficina({ transmision: 'other', combustible: 'plugin_hybrid' }),
      vehiculoChina({ transmision: 'robotizada', combustible: 'electric' }),
    ]
    expect(textos(filaDe(lotes, 'Transmisión'))).toEqual(['Automática', 'Otra', 'Robotizada'])
    expect(textos(filaDe(lotes, 'Combustible'))).toEqual([
      'Gasolina',
      'Híbrido enchufable',
      'Eléctrico',
    ])
  })

  it('un valor desconocido se muestra tal cual en vez de ocultarse', () => {
    const fila = filaDe(
      [vehiculoUsa({ transmision: 'dct' }), vehiculoOficina({ transmision: 'manual' })],
      'Transmisión',
    )
    expect(textos(fila)).toEqual(['dct', 'Manual'])
  })

  it('tracción y motor salen como vienen; un campo en blanco es «Sin dato»', () => {
    const lotes = [
      vehiculoUsa({ traccion: 'AWD', motor: '2.5L I4' }),
      vehiculoOficina({ traccion: 'FWD', motor: '  ' }),
    ]
    expect(textos(filaDe(lotes, 'Tracción'))).toEqual(['AWD', 'FWD'])
    expect(textos(filaDe(lotes, 'Motor'))).toEqual(['2.5L I4', SIN_DATO])
  })

  it('si la base no trae ninguno de los cuatro campos nuevos, sus filas desaparecen', () => {
    const etiquetas = construirSeccionesComparacion([vehiculoUsa(), vehiculoOficina()], AHORA_MS)
      .flatMap((s) => s.filas)
      .map((f) => f.etiqueta)
    for (const etiqueta of ['Transmisión', 'Combustible', 'Tracción', 'Motor']) {
      expect(etiquetas).not.toContain(etiqueta)
    }
  })

  it('kilometraje: con km, formateado; china 0 km, «0 km»; sin dato, «Sin dato»', () => {
    const fila = filaDe(
      [
        vehiculoUsa({ km: 58000 }),
        vehiculoChina({ condicion: 'new' }),
        vehiculoOficina({ km: null }),
      ],
      'Kilometraje',
    )
    expect(textos(fila)).toEqual([`${(58000).toLocaleString('es-BO')} km`, '0 km', SIN_DATO])
  })
})

describe('construirSeccionesComparacion — precio y estado', () => {
  it('sin precio, «Consultar precio»: nunca «Sin dato» ni un guion', () => {
    const fila = filaDe([vehiculoUsa({ precioUsd: null })], 'Puesto en Bolivia')
    expect(textos(fila)).toEqual(['Consultar precio'])
    expect(fila?.celdas[0]?.tipo).toBe('valor')
  })

  it('usa el techo cuando viene, no el margen del precio único', () => {
    const fila = filaDe(
      [vehiculoUsa({ precioUsd: 18000, precioHastaUsd: 22000 })],
      'Puesto en Bolivia',
    )
    expect(textos(fila)).toEqual(['$us 18.000 – 22.000'])
  })

  it.each([
    ['usa', vehiculoUsa],
    ['china', vehiculoChina],
    ['oficina', vehiculoOficina],
  ] as const)('%s: holgura 0 es un solo número y holgura mayor que 0 es un rango', (_, lote) => {
    const unico = filaDe([lote({ precioUsd: 14500, precioHastaUsd: 14500 })], 'Puesto en Bolivia')
    expect(textos(unico)).toEqual(['$us 14.500'])

    const rango = filaDe([lote({ precioUsd: 14500, precioHastaUsd: 16800 })], 'Puesto en Bolivia')
    expect(textos(rango)).toEqual(['$us 14.500 – 16.800'])
  })

  it('un precio único y un rango conviven en la misma fila, cada uno como es', () => {
    const fila = filaDe(
      [
        vehiculoChina({ precioUsd: 14500, precioHastaUsd: 14500 }),
        vehiculoUsa({ precioUsd: 18000, precioHastaUsd: 22000 }),
      ],
      'Puesto en Bolivia',
    )
    expect(textos(fila)).toEqual(['$us 14.500', '$us 18.000 – 22.000'])
  })

  it('la nota de precio se muestra cuando existe y «Sin dato» donde falta', () => {
    const fila = filaDe(
      [vehiculoUsa({ precioNota: 'Incluye flete' }), vehiculoOficina()],
      'Nota de precio',
    )
    expect(textos(fila)).toEqual(['Incluye flete', SIN_DATO])
  })

  it('estado: los cinco, cada uno con su texto', () => {
    const lotes = [
      vehiculoUsa({ finSubastaUtc: '2026-09-19T09:12:00.000Z' }),
      vehiculoUsa({ id: 'b', finSubastaUtc: null }),
      vehiculoUsa({ id: 'c', finSubastaUtc: '2026-09-18T00:00:00.000Z' }),
      vehiculoOficina(),
      vehiculoChina(),
    ]
    expect(textos(filaDe(lotes, 'Estado'))).toEqual([
      'Cierra en 9h 12m',
      'Sin fecha',
      'Cerrada',
      'Disponible en Santa Cruz',
      '0 km a pedido',
    ])
  })

  it('estado: oficina sin ciudad dice solo «Disponible»', () => {
    const fila = filaDe([vehiculoOficina({ ubicacion: null }), vehiculoChina()], 'Estado')
    expect(textos(fila)).toEqual(['Disponible', '0 km a pedido'])
  })

  it('urgente solo cuando la subasta cierra hoy en La Paz', () => {
    const lotes = [
      vehiculoUsa({ finSubastaUtc: '2026-09-19T03:00:00.000Z' }),
      vehiculoUsa({ id: 'b', finSubastaUtc: '2026-09-19T05:00:00.000Z' }),
      vehiculoOficina(),
    ]
    expect(filaDe(lotes, 'Estado')?.celdas.map((c) => c.urgente)).toEqual([true, false, false])
  })

  it('origen: etiqueta del sitio, no el valor interno', () => {
    expect(textos(filaDe([vehiculoUsa(), vehiculoChina(), vehiculoOficina()], 'Origen'))).toEqual([
      'Subasta EE. UU.',
      'Catálogo China',
      'Oficina',
    ])
  })
})

describe('construirSeccionesComparacion — coincidencias', () => {
  it('dos lotes usa idénticos coinciden en cada fila', () => {
    const secciones = construirSeccionesComparacion([vehiculoUsa(), vehiculoUsa()], AHORA_MS)
    expect(secciones.flatMap((s) => s.filas).every((f) => f.coincide)).toBe(true)
  })

  it('lotes distintos: la fila de año no coincide', () => {
    const fila = filaDe([vehiculoUsa({ anio: 2019 }), vehiculoUsa({ anio: 2021 })], 'Año')
    expect(fila?.coincide).toBe(false)
  })

  it('acepta un solo vehículo: todas las filas coinciden consigo mismas', () => {
    const secciones = construirSeccionesComparacion([vehiculoUsa()], AHORA_MS)
    expect(secciones.flatMap((s) => s.filas).every((f) => f.coincide)).toBe(true)
  })
})
