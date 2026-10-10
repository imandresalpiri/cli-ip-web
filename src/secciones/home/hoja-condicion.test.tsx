import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  vehiculoChina,
  vehiculoOficina,
  vehiculoUsa,
} from '@/entities/vehiculo/filas-comparacion.fixtures'
import { selloHoja } from '@/entities/vehiculo/hoja-condicion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { HojaCondicion } from './hoja-condicion'
import { SelloHoja } from './sello-hoja'

// Viernes 9 de octubre de 2026, 18:00 en La Paz (UTC−4).
const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const enHoras = (horas: number) => new Date(AHORA + horas * 3_600_000).toISOString()

function pintar(vehiculo: Vehiculo) {
  return render(
    <HojaCondicion
      vehiculo={vehiculo}
      sello={<SelloHoja sello={selloHoja(vehiculo, AHORA)} />}
      botonContacto={<button type="button">Contactar asesor disponible</button>}
    />,
  )
}

/** El valor de la celda cuya etiqueta es `etiqueta`. */
function celda(etiqueta: string): HTMLElement {
  const dd = screen.getByText(etiqueta, { selector: 'dt' }).nextElementSibling
  if (!(dd instanceof HTMLElement)) throw new Error(`«${etiqueta}» no tiene valor`)
  return dd
}

function etiquetas(): (string | null)[] {
  return screen.getAllByRole('term').map((dt) => dt.textContent)
}

const SUBASTA = vehiculoUsa({
  titulo: 'Kia Sportage',
  slug: 'kia-sportage',
  anio: 2022,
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
  finSubastaUtc: enHoras(3.2),
})

describe('HojaCondicion — subasta que cierra hoy', () => {
  it('lleva el título de sección y la línea de apoyo, sobre tinta con retícula', () => {
    const { container } = pintar(SUBASTA)
    const titulo = screen.getByRole('heading', { level: 2, name: 'Cada subasta, con su hoja' })
    expect(titulo).toHaveClass('remate-titulo-seccion')
    expect(container.querySelector('section')).toHaveClass('remate-reticula')
    // Texto de menos de 18 px sobre la retícula: va sobre bloque sólido.
    const apoyo = screen.getByText('Los mismos campos en todos los lotes, en el mismo lugar.')
    expect(apoyo).toHaveClass('remate-bloque')
    expect(apoyo.className).toContain('text-(--sobre-tinta)')
  })

  it('la hoja es un documento de papel con marcas de esquina, su sombra y el título del lote', () => {
    pintar(SUBASTA)
    const hoja = screen.getByRole('article', { name: 'Kia Sportage' })
    expect(hoja).toHaveClass('remate-esquinas', 'bg-papel', 'shadow-hoja', 'rounded-[4px]')
    expect(within(hoja).getByRole('heading', { level: 3 })).toHaveClass('remate-titulo-hoja')
    expect(within(hoja).getByText('Subasta EE. UU. · FL - Miami')).toBeInTheDocument()
    expect(within(hoja).getByText('2022 · 102.699 km · Automática · 4WD')).toBeInTheDocument()
  })

  it('el sello es rojo y dice «Cierra hoy» con el tiempo que falta', () => {
    const { container } = pintar(SUBASTA)
    const sello = container.querySelector('[data-sello]')
    expect(sello).toHaveAttribute('data-sello', 'rojo')
    expect(sello).toHaveTextContent('Cierra hoy · 3h 12m')
    expect(sello).toHaveClass('border-rojo', 'text-rojo-oscuro')
    expect(sello?.querySelector('time')).toHaveAttribute('datetime', enHoras(3.2))
  })

  it('las seis celdas de condición, en su orden, con el dato real del lote', () => {
    pintar(SUBASTA)
    expect(etiquetas()).toEqual([
      'Daño principal',
      'Daño secundario',
      'Código de título',
      'Enciende y anda',
      'Tiene llave',
      'Motor',
    ])
    expect(celda('Daño principal')).toHaveTextContent('All Over')
    expect(celda('Daño secundario')).toHaveTextContent('Undercarriage')
    expect(celda('Código de título')).toHaveTextContent('SALVAGE')
    expect(celda('Enciende y anda')).toHaveTextContent('✓ Enciende y anda')
    expect(celda('Tiene llave')).toHaveTextContent('✕ Sin llave')
    expect(celda('Motor')).toHaveTextContent('2.4L I4')
  })

  it('la condición se dice con marca, texto y color: nunca solo con color', () => {
    pintar(SUBASTA)
    expect(screen.getByText('✓ Enciende y anda')).toHaveClass('text-ok')
    expect(screen.getByText('✕ Sin llave')).toHaveClass('text-rojo-oscuro')
    expect(screen.getByText('SALVAGE')).toHaveClass('text-aviso')
  })

  it('el precio ancla es un rango en Archivo, con su etiqueta y la referencia rotulada', () => {
    pintar(SUBASTA)
    expect(screen.getByText('Puesto en Bolivia')).toBeInTheDocument()
    expect(screen.getByText('$us 16.000 – 19.900')).toHaveClass('remate-precio-ancla')
    expect(screen.getByText('Valor de mercado en EE. UU.')).toBeInTheDocument()
    expect(screen.getByText('$us 25.400')).not.toHaveClass('remate-precio-ancla')
  })

  it('ofrece la ficha completa del lote y el botón de contacto', () => {
    pintar(SUBASTA)
    expect(screen.getByRole('link', { name: 'Ver la ficha completa' })).toHaveAttribute(
      'href',
      '/vehiculos/usa/kia-sportage',
    )
    expect(screen.getByRole('button', { name: 'Contactar asesor disponible' })).toBeInTheDocument()
  })
})

describe('HojaCondicion — subasta que no cierra hoy', () => {
  it('el sello dice el día y la hora de La Paz, no una cuenta regresiva', () => {
    // 18:00 del viernes + 31 h 42 min = 01:42 del domingo 11.
    const { container } = pintar(vehiculoUsa({ finSubastaUtc: enHoras(31.7) }))
    const sello = container.querySelector('[data-sello]')
    expect(sello).toHaveAttribute('data-sello', 'rojo')
    expect(sello).toHaveTextContent('Cierra dom 11 oct · 01:42 (hora de La Paz)')
    expect(sello).not.toHaveTextContent('Cierra hoy')
    expect(screen.getByText('(hora de La Paz)')).toHaveClass('sr-only')
  })

  it('una subasta ya cerrada lleva sello neutro, sin rojo y sin contador en cero', () => {
    const { container } = pintar(vehiculoUsa({ finSubastaUtc: enHoras(-2) }))
    const sello = container.querySelector('[data-sello]')
    expect(sello).toHaveAttribute('data-sello', 'neutro')
    expect(sello).toHaveTextContent('Subasta · Cerrada')
    expect(sello?.className).not.toMatch(/rojo/u)
  })
})

describe('HojaCondicion — el título nombra lo que muestra', () => {
  const titulo = () => screen.getByRole('heading', { level: 2 })

  it('con un lote de subasta dice «Cada subasta, con su hoja»', () => {
    pintar(SUBASTA)
    expect(titulo()).toHaveTextContent('Cada subasta, con su hoja')
  })

  it('con un lote en oficina dice «Cada lote, con su hoja»', () => {
    pintar(vehiculoOficina({ titulo: 'Hyundai Tucson 2023', precioUsd: 33500 }))
    expect(titulo()).toHaveTextContent('Cada lote, con su hoja')
    expect(screen.queryByText(/subasta, con su hoja/u)).not.toBeInTheDocument()
  })

  it('con un lote de catálogo China dice «Cada lote, con su hoja»', () => {
    pintar(vehiculoChina({ titulo: 'BYD Atto 3', precioUsd: null }))
    expect(titulo()).toHaveTextContent('Cada lote, con su hoja')
  })

  it('la línea de apoyo es la misma en los dos casos y no habla de subastas', () => {
    pintar(vehiculoOficina({ titulo: 'Hyundai Tucson 2023' }))
    expect(
      screen.getByText('Los mismos campos en todos los lotes, en el mismo lugar.'),
    ).toBeInTheDocument()
  })
})

describe('HojaCondicion — sello bajo 600 px', () => {
  it('nace estático y sin giro; el giro y la posición absoluta solo valen desde 600 px', () => {
    const { container } = pintar(SUBASTA)
    const clases = container.querySelector('[data-sello]')?.className.split(/\s+/u) ?? []
    expect(clases).toContain('min-[600px]:-rotate-5')
    expect(clases).toContain('min-[600px]:absolute')
    expect(clases.filter((clase) => /^-?rotate-|^absolute$/u.test(clase))).toEqual([])
    // En el flujo, antes de la cabecera de la hoja: no puede tapar ningún dato.
    const hoja = screen.getByRole('article')
    expect(hoja.firstElementChild).toHaveAttribute('data-sello')
  })
})

describe('HojaCondicion — lote en oficina', () => {
  const oficina = vehiculoOficina({
    titulo: 'Hyundai Tucson 2023',
    anio: 2023,
    km: 8000,
    transmision: 'automatic',
    combustible: 'gasoline',
    traccion: 'AWD',
    carroceria: 'SUV',
    color: 'Negro',
    ubicacion: 'Santa Cruz',
    negociable: true,
    aceptaPermuta: false,
    precioUsd: 33500,
  })

  it('el sello es verde y dice «En oficina» con la ciudad', () => {
    const { container } = pintar(oficina)
    const sello = container.querySelector('[data-sello]')
    expect(sello).toHaveAttribute('data-sello', 'verde')
    expect(sello).toHaveTextContent('En oficina · Santa Cruz')
    expect(sello).toHaveClass('border-ok', 'text-ok')
    expect(sello?.querySelector('time')).toBeNull()
  })

  it('sin ciudad el sello dice solo «En oficina»', () => {
    const { container } = pintar(vehiculoOficina({ ubicacion: null }))
    expect(container.querySelector('[data-sello]')?.textContent).toBe('En oficina')
  })

  it('las celdas son las de su origen, sin ninguna de subasta', () => {
    pintar(oficina)
    expect(etiquetas()).toEqual([
      'Kilometraje',
      'Transmisión',
      'Combustible',
      'Tracción',
      'Negociable',
      'Acepta permuta',
    ])
    expect(celda('Kilometraje')).toHaveTextContent('8.000 km')
    expect(celda('Transmisión')).toHaveTextContent('Automática')
    expect(celda('Combustible')).toHaveTextContent('Gasolina')
    expect(celda('Negociable')).toHaveTextContent('Sí')
    expect(celda('Acepta permuta')).toHaveTextContent('No')
    expect(screen.getByText('Oficina · Disponible')).toBeInTheDocument()
    expect(screen.queryByText(/Valor de mercado/u)).not.toBeInTheDocument()
  })
})

describe('HojaCondicion — lote de catálogo China', () => {
  const china = vehiculoChina({
    titulo: 'BYD Atto 3',
    anio: 2026,
    condicion: 'new',
    transmision: 'other',
    combustible: 'electric',
    traccion: 'Delantera',
    categoria: 'SUV y camionetas',
    carroceria: 'Crossover',
    precioUsd: null,
  })

  it('el sello es verde y dice «A pedido · China»', () => {
    const { container } = pintar(china)
    const sello = container.querySelector('[data-sello]')
    expect(sello).toHaveAttribute('data-sello', 'verde')
    expect(sello).toHaveTextContent('A pedido · China')
  })

  it('las celdas son las de su origen, y sin precio dice «Consultar precio»', () => {
    pintar(china)
    expect(etiquetas()).toEqual([
      'Kilometraje',
      'Transmisión',
      'Combustible',
      'Tracción',
      'Motor',
      'Categoría',
    ])
    expect(celda('Kilometraje')).toHaveTextContent('0 km')
    expect(celda('Combustible')).toHaveTextContent('Eléctrico')
    expect(celda('Categoría')).toHaveTextContent('SUV y camionetas')
    expect(celda('Motor')).toHaveTextContent('Sin dato')
    expect(screen.getByText('Consultar precio')).toHaveClass('remate-precio-ancla')
    expect(screen.getByText('Catálogo China · 0 km')).toBeInTheDocument()
  })
})

describe('HojaCondicion — dato ausente', () => {
  const CASOS: [string, Vehiculo][] = [
    ['Daño principal', vehiculoUsa({ danoPrincipal: null })],
    ['Daño secundario', vehiculoUsa({ danoSecundario: null })],
    ['Código de título', vehiculoUsa({ codigoTitulo: null })],
    ['Enciende y anda', vehiculoUsa({ enciendeYAnda: null })],
    ['Tiene llave', vehiculoUsa({ tieneLlave: null })],
    ['Motor', vehiculoUsa({ motor: null })],
    ['Kilometraje', vehiculoOficina({ km: null })],
    ['Transmisión', vehiculoOficina({ transmision: null })],
    ['Combustible', vehiculoOficina({ combustible: null })],
    ['Tracción', vehiculoOficina({ traccion: null })],
    ['Negociable', vehiculoOficina({ negociable: null })],
    ['Acepta permuta', vehiculoOficina({ aceptaPermuta: null })],
    ['Kilometraje', vehiculoChina({ condicion: 'used', km: null })],
    ['Motor', vehiculoChina({ motor: null })],
    ['Categoría', vehiculoChina({ categoria: null })],
  ]

  it.each(CASOS)('«%s» sin dato dice «Sin dato», y la celda sigue en su lugar', (etiqueta, v) => {
    pintar(v)
    expect(celda(etiqueta)).toHaveTextContent('Sin dato')
    expect(screen.getAllByRole('term')).toHaveLength(6)
    expect(screen.getAllByRole('definition')).toHaveLength(6)
  })

  it('con todo vacío no hay guiones, ceros ni signos de exclamación en la hoja', () => {
    const vacio = vehiculoUsa({
      anio: null,
      km: null,
      ubicacion: null,
      danoPrincipal: null,
      danoSecundario: null,
      codigoTitulo: null,
      enciendeYAnda: null,
      tieneLlave: null,
      motor: null,
      precioUsd: null,
      finSubastaUtc: null,
    })
    const { container } = pintar(vacio)
    const texto = container.textContent
    expect(screen.getAllByText('Sin dato')).toHaveLength(6)
    expect(texto).not.toMatch(/[!¡—]/u)
    expect(texto).not.toMatch(/\$us 0\b|\$0/u)
    expect(texto).not.toContain('null')
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })
})
