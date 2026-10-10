import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { vehiculoOficina, vehiculoUsa } from '@/entities/vehiculo/filas-comparacion.fixtures'
import { tableroSubastas } from '@/entities/vehiculo/tablero-subastas'
import { TableroSubastas } from './tablero-subastas'

// 18:00 del viernes 9 de octubre en La Paz.
const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const HOY_2130 = '2026-10-10T01:30:00.000Z'
const DOMINGO = '2026-10-11T04:09:00.000Z'

function renderTablero(lotes: Parameters<typeof tableroSubastas>[0]) {
  return render(<TableroSubastas tablero={tableroSubastas(lotes, AHORA)} />)
}

const filasDeDatos = () =>
  within(screen.getAllByRole('rowgroup')[1] as HTMLElement).getAllByRole('row')

describe('TableroSubastas: la sección', () => {
  it('sin subastas abiertas no se renderiza', () => {
    const { container } = renderTablero([vehiculoOficina()])
    expect(container).toBeEmptyDOMElement()
  })

  it('título de sección y la línea «N lotes · M cierran hoy · hora de La Paz»', () => {
    renderTablero([
      vehiculoUsa({ id: 'a', finSubastaUtc: HOY_2130 }),
      vehiculoUsa({ id: 'b', finSubastaUtc: DOMINGO }),
    ])
    expect(screen.getByRole('heading', { level: 2, name: 'Subastas abiertas' })).toHaveClass(
      'remate-titulo-seccion',
    )
    expect(screen.getByText('2 lotes · 1 cierra hoy · hora de La Paz')).toBeInTheDocument()
  })

  it('sin cierres hoy la línea no dice «0 cierran hoy»', () => {
    renderTablero([vehiculoUsa({ finSubastaUtc: DOMINGO })])
    expect(screen.getByText('1 lote · hora de La Paz')).toBeInTheDocument()
  })
})

describe('TableroSubastas: tabla semántica', () => {
  it('es una tabla con caption, encabezados de columna y encabezado de fila', () => {
    renderTablero([vehiculoUsa({ titulo: 'Toyota Tacoma', finSubastaUtc: HOY_2130 })])
    const tabla = screen.getByRole('table', { name: /Subastas abiertas, ordenadas por hora/u })
    expect(tabla.tagName).toBe('TABLE')
    expect(tabla.querySelector('caption')).not.toBeNull()

    const columnas = within(tabla).getAllByRole('columnheader')
    expect(columnas.map((th) => th.textContent)).toEqual([
      'Cierre',
      'Vehículo',
      'Daño',
      'Título',
      'Condición',
      'Puesto en Bolivia',
    ])
    for (const th of columnas) expect(th).toHaveAttribute('scope', 'col')

    const cabeceraFila = within(tabla).getByRole('rowheader')
    expect(cabeceraFila).toHaveAttribute('scope', 'row')
    expect(cabeceraFila).toHaveTextContent('Toyota Tacoma')
    expect(within(filasDeDatos()[0] as HTMLElement).getAllByRole('cell')).toHaveLength(5)
  })

  it('cada fila enlaza a la ficha del lote', () => {
    renderTablero([
      vehiculoUsa({ titulo: 'Toyota Tacoma', slug: 'tacoma', finSubastaUtc: HOY_2130 }),
    ])
    const enlace = screen.getByRole('link', { name: 'Toyota Tacoma' })
    expect(enlace).toHaveAttribute('href', '/vehiculos/usa/tacoma')
    expect(enlace).toHaveClass('tablero-enlace')
  })

  it('la primera fila, la del reloj, es la única destacada', () => {
    renderTablero([
      vehiculoUsa({ id: 'a', finSubastaUtc: HOY_2130 }),
      vehiculoUsa({ id: 'b', finSubastaUtc: DOMINGO }),
    ])
    const [primera, segunda] = filasDeDatos()
    expect(primera).toHaveAttribute('data-primera')
    expect(segunda).not.toHaveAttribute('data-primera')
  })
})

describe('TableroSubastas: las filas', () => {
  it('cierra hoy: «Hoy», la hora de La Paz, rojiza y con punto', () => {
    renderTablero([vehiculoUsa({ finSubastaUtc: HOY_2130 })])
    const hora = within(filasDeDatos()[0] as HTMLElement).getByText(/21:30/u)
    expect(hora.tagName).toBe('TIME')
    expect(hora).toHaveAttribute('datetime', HOY_2130)
    expect(hora).toHaveTextContent('Hoy21:30')
    expect(hora).toHaveClass('text-rojo-claro')
    expect(hora.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('no cierra hoy: la fecha y la hora, sin rojo ni punto', () => {
    renderTablero([vehiculoUsa({ finSubastaUtc: DOMINGO })])
    const hora = within(filasDeDatos()[0] as HTMLElement).getByText(/00:09/u)
    expect(hora).toHaveTextContent('dom 11 oct00:09')
    expect(hora).not.toHaveClass('text-rojo-claro')
    expect(hora.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('daño, título, condición con ✓/✕ y texto, y precio como rango', () => {
    renderTablero([
      vehiculoUsa({
        finSubastaUtc: HOY_2130,
        danoPrincipal: 'Front End',
        codigoTitulo: 'SALVAGE',
        enciendeYAnda: true,
        tieneLlave: false,
      }),
    ])
    const fila = within(filasDeDatos()[0] as HTMLElement)
    expect(fila.getByText('Front End')).toBeInTheDocument()
    expect(fila.getByText('SALVAGE')).toHaveAttribute('data-estado', 'titulo')
    expect(fila.getByText('✓ Anda')).toHaveAttribute('data-estado', 'si')
    expect(fila.getByText('✕ Sin llave')).toHaveAttribute('data-estado', 'no')
    expect(fila.getByText('$us 19.300 – 24.000')).toBeInTheDocument()
  })

  it('sin dato de daño, título ni condición dice «Sin dato» en las tres, nunca un guion', () => {
    renderTablero([
      vehiculoUsa({
        finSubastaUtc: HOY_2130,
        danoPrincipal: null,
        codigoTitulo: null,
        enciendeYAnda: null,
        tieneLlave: null,
        precioUsd: null,
      }),
    ])
    const fila = filasDeDatos()[0] as HTMLElement
    const celdas = within(fila).getAllByRole('cell')
    expect(celdas[1]).toHaveTextContent('Sin dato')
    expect(celdas[2]).toHaveTextContent('Sin dato')
    expect(celdas[3]).toHaveTextContent('Sin dato')
    expect(within(fila).getByText('Consultar precio')).toBeInTheDocument()
    expect(fila.textContent).not.toMatch(/[—–-]\s*$|^\s*[—-]/u)
    expect(fila.textContent).not.toContain('—')
  })
})

describe('TableroSubastas: el máximo', () => {
  const lotes = (cuantos: number) =>
    Array.from({ length: cuantos }, (_, i) =>
      vehiculoUsa({
        id: `lote-${i.toString()}`,
        slug: `lote-${i.toString()}`,
        finSubastaUtc: new Date(AHORA + (i + 1) * 3600 * 1000).toISOString(),
      }),
    )

  it('con más de ocho muestra ocho y enlaza al catálogo de subastas por cierre', () => {
    renderTablero(lotes(11))
    expect(filasDeDatos()).toHaveLength(8)
    expect(screen.getByText(/^11 lotes · /u)).toBeInTheDocument()
    // `orden=cierre` es el orden por defecto de /vehiculos: no hace falta en la URL.
    expect(screen.getByRole('link', { name: 'Ver todas las subastas' })).toHaveAttribute(
      'href',
      '/vehiculos?origen=usa',
    )
  })

  it('con ocho o menos no hay enlace', () => {
    renderTablero(lotes(8))
    expect(filasDeDatos()).toHaveLength(8)
    expect(screen.queryByRole('link', { name: 'Ver todas las subastas' })).not.toBeInTheDocument()
  })
})
