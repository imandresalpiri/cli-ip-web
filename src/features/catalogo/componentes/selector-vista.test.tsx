import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import { SelectorVista } from './selector-vista'

const BASE: EstadoUrlCatalogo = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  anio: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
  q: null,
  pagina: 1,
  orden: 'cierre',
  comparar: null,
  vista: 'rejilla',
}

function selector() {
  return screen.getByRole('navigation', { name: 'Vista del catálogo' })
}

describe('SelectorVista', () => {
  it('son tres enlaces, en el orden Rejilla · Lista · Tabla', () => {
    render(<SelectorVista estado={BASE} basePath="/vehiculos" />)
    const enlaces = within(selector()).getAllByRole('link')
    expect(enlaces.map((enlace) => enlace.textContent)).toEqual(['Rejilla', 'Lista', 'Tabla'])
  })

  it('ninguno se anuncia como botón ni como conmutador', () => {
    render(<SelectorVista estado={BASE} basePath="/vehiculos" />)
    expect(within(selector()).queryAllByRole('button')).toHaveLength(0)
    for (const enlace of within(selector()).getAllByRole('link')) {
      expect(enlace).not.toHaveAttribute('role')
      expect(enlace).not.toHaveAttribute('aria-pressed')
    }
  })

  it.each([
    ['rejilla', 'Rejilla'],
    ['lista', 'Lista'],
    ['tabla', 'Tabla'],
  ] as const)('aria-current marca solo la vista activa (%s)', (vista, etiqueta) => {
    render(<SelectorVista estado={{ ...BASE, vista }} basePath="/vehiculos" />)
    const actual = within(selector())
      .getAllByRole('link')
      .filter((enlace) => enlace.getAttribute('aria-current') === 'true')
    expect(actual).toHaveLength(1)
    expect(actual[0]).toHaveTextContent(etiqueta)
  })

  it('el enlace de Rejilla no escribe vista=rejilla; los otros dos sí escriben la suya', () => {
    render(<SelectorVista estado={{ ...BASE, vista: 'lista' }} basePath="/vehiculos" />)
    expect(screen.getByRole('link', { name: 'Rejilla' })).toHaveAttribute('href', '/vehiculos')
    expect(screen.getByRole('link', { name: 'Lista' })).toHaveAttribute(
      'href',
      '/vehiculos?vista=lista',
    )
    expect(screen.getByRole('link', { name: 'Tabla' })).toHaveAttribute(
      'href',
      '/vehiculos?vista=tabla',
    )
  })

  it('cambiar de vista conserva filtros, orden, página y comparar', () => {
    const estado: EstadoUrlCatalogo = {
      ...BASE,
      vista: 'lista',
      origen: ['usa'],
      marca: ['Toyota'],
      orden: 'precio_asc',
      pagina: 3,
      comparar: ['usa:a', 'usa:b'],
    }
    render(<SelectorVista estado={estado} basePath="/vehiculos" />)

    for (const etiqueta of ['Rejilla', 'Tabla']) {
      const href = screen.getByRole('link', { name: etiqueta }).getAttribute('href') ?? ''
      const params = new URLSearchParams(href.split('?')[1])
      expect(params.get('origen')).toBe('usa')
      expect(params.get('marca')).toBe('Toyota')
      expect(params.get('orden')).toBe('precio_asc')
      expect(params.get('pagina')).toBe('3')
      expect(params.get('comparar')).toBe('usa:a,usa:b')
    }
    expect(screen.getByRole('link', { name: 'Rejilla' }).getAttribute('href')).not.toContain(
      'vista=',
    )
  })

  it('usa el basePath que recibe (/a/[handle] comparte el selector)', () => {
    render(<SelectorVista estado={{ ...BASE, vista: 'tabla' }} basePath="/a/sofia-ramos" />)
    expect(screen.getByRole('link', { name: 'Lista' })).toHaveAttribute(
      'href',
      '/a/sofia-ramos?vista=lista',
    )
  })

  it('cada opción lleva su icono SVG decorativo antes del texto', () => {
    render(<SelectorVista estado={BASE} basePath="/vehiculos" />)
    for (const enlace of within(selector()).getAllByRole('link')) {
      const icono = enlace.querySelector('svg')
      expect(icono).not.toBeNull()
      expect(icono).toHaveAttribute('aria-hidden', 'true')
      expect(enlace.firstElementChild).toBe(icono)
    }
  })
})
