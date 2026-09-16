import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import { ChipsFiltroActivo } from './chips-filtro-activo'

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
  vista: 'tabla',
}

describe('ChipsFiltroActivo — chip de precio', () => {
  it('un solo "$us" para los dos extremos, no uno por extremo', () => {
    render(
      <ChipsFiltroActivo
        estado={{ ...BASE, precioMin: 20000, precioMax: 10000 }}
        basePath="/vehiculos"
      />,
    )
    expect(screen.getByText('Puesto en Bolivia: $us 20.000 – 10.000')).toBeInTheDocument()
  })

  it('nombra la faceta igual que el panel con un solo extremo puesto', () => {
    render(<ChipsFiltroActivo estado={{ ...BASE, precioMin: 5000 }} basePath="/vehiculos" />)
    expect(screen.getByText('Puesto en Bolivia: $us 5.000')).toBeInTheDocument()
  })

  it('quitar el chip de precio también limpia `incluirSinPrecio`', () => {
    render(
      <ChipsFiltroActivo
        estado={{ ...BASE, precioMin: 5000, incluirSinPrecio: false }}
        basePath="/vehiculos"
      />,
    )
    const enlace = screen.getByText(/Puesto en Bolivia/).closest('a')
    expect(enlace?.getAttribute('href')).not.toContain('incluirSinPrecio')
  })
})
