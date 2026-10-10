import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  vehiculoChina,
  vehiculoOficina,
  vehiculoUsa,
} from '@/entities/vehiculo/filas-comparacion.fixtures'
import { FranjaReloj } from './franja-reloj'

const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const EN_TRES_HORAS = new Date(AHORA + 3 * 3600 * 1000).toISOString()

// jsdom no trae `matchMedia`, y el reloj lo consulta al montar. La hora del
// sistema se fija: al montar, el reloj corrige contra `Date.now()`.
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(AHORA)
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false })),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('FranjaReloj con subastas abiertas', () => {
  it('presenta el lote que cierra primero, el reloj, el precio en rango y el enlace a su ficha', () => {
    render(
      <FranjaReloj
        ahoraMs={AHORA}
        enStock={vehiculoOficina()}
        cierres={[
          vehiculoUsa({
            titulo: 'Toyota Tacoma 2019',
            slug: 'tacoma-2019',
            finSubastaUtc: EN_TRES_HORAS,
            danoPrincipal: 'Front End',
            codigoTitulo: 'SALVAGE',
            ubicacion: 'Houston, TX',
          }),
        ]}
      />,
    )
    expect(screen.getByText(/Próximo cierre · Subasta EE\. UU\./u)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Toyota Tacoma 2019')
    expect(screen.getByText('Front End · Título salvage · Houston, TX')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toBeInTheDocument()
    expect(screen.getByText('Puesto en Bolivia')).toBeInTheDocument()
    expect(screen.getByText('$us 19.300 – 24.000')).toHaveClass('remate-precio-ancla')
    expect(screen.getByRole('link', { name: 'Ver la ficha del lote' })).toHaveAttribute(
      'href',
      '/vehiculos/usa/tacoma-2019',
    )
    expect(screen.queryByText('Listo para entregar')).not.toBeInTheDocument()
  })

  it('el respaldo en stock viaja sin foto: una imagen que no se ve no se precarga', () => {
    vi.setSystemTime(AHORA + 4 * 3600 * 1000) // el único cierre ya venció
    const { container } = render(
      <FranjaReloj
        ahoraMs={AHORA}
        enStock={vehiculoOficina({ imagen: 'https://ejemplo.test/f.webp' })}
        cierres={[vehiculoUsa({ finSubastaUtc: EN_TRES_HORAS })]}
      />,
    )
    expect(screen.getByText('Listo para entregar')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('un dato ausente se omite de la línea del lote, sin guiones', () => {
    render(
      <FranjaReloj
        ahoraMs={AHORA}
        enStock={null}
        cierres={[
          vehiculoUsa({
            finSubastaUtc: EN_TRES_HORAS,
            danoPrincipal: null,
            codigoTitulo: null,
            ubicacion: 'Miami, FL',
          }),
        ]}
      />,
    )
    expect(screen.getByText('Miami, FL')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/—|Sin dato/u)
  })
})

describe('FranjaReloj sin subastas abiertas', () => {
  it('presenta un lote de oficina: «Listo para entregar», foto chica, precio en rango, sin reloj', () => {
    const { container } = render(
      <FranjaReloj
        ahoraMs={AHORA}
        cierres={[]}
        enStock={vehiculoOficina({
          titulo: 'Nissan Frontier PRO4X',
          slug: 'frontier',
          imagen: 'https://ejemplo.test/f.webp',
          precioUsd: 47000,
        })}
      />,
    )
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.getByText('Listo para entregar')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Nissan Frontier PRO4X')
    expect(screen.getByText('$us 42.300 – 52.600')).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://ejemplo.test/f.webp')
    expect(screen.getByRole('link', { name: 'Ver la ficha del lote' })).toHaveAttribute(
      'href',
      '/vehiculos/oficina/frontier',
    )
  })

  it('sin precio dice «Consultar precio»', () => {
    render(
      <FranjaReloj ahoraMs={AHORA} cierres={[]} enStock={vehiculoOficina({ precioUsd: null })} />,
    )
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })

  it('una unidad de China no dice «Listo para entregar»: dice su promesa de origen', () => {
    render(<FranjaReloj ahoraMs={AHORA} cierres={[]} enStock={vehiculoChina()} />)
    expect(screen.queryByText('Listo para entregar')).not.toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('sin subastas ni stock la franja queda vacía (y `empty:hidden` la esconde)', () => {
    const { container } = render(<FranjaReloj ahoraMs={AHORA} cierres={[]} enStock={null} />)
    const franja = container.querySelector('[data-franja]')
    expect(franja).toBeEmptyDOMElement()
    expect(franja).toHaveClass('empty:hidden')
  })
})
