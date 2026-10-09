import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehiculoOficina, VehiculoUsa } from '@/entities/vehiculo/tipos'
import { RejillaVehiculos } from './rejilla-vehiculos'

const usa: VehiculoUsa = {
  origen: 'usa',
  id: 'u1',
  slug: 'toyota-hilux',
  titulo: 'Toyota Hilux',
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
  marca: 'Toyota',
  modelo: 'Hilux',
  precioUsd: 30000,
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
  ubicacion: 'NV - Las Vegas',
  fechaSubasta: null,
  finSubastaUtc: new Date(Date.now() + 2 * 86_400_000).toISOString(),
  estadoSubasta: null,
  banderasSubasta: null,
  danoPrincipal: null,
  danoSecundario: null,
  codigoTitulo: null,
  enciendeYAnda: true,
  tieneLlave: true,
  notaSubasta: null,
}

const oficina: VehiculoOficina = {
  ...usa,
  origen: 'oficina',
  id: 'o1',
  slug: 'honda-civic',
  titulo: 'Honda Civic',
  negociable: null,
  aceptaPermuta: null,
  valorMercadoUsaUsd: null,
  ubicacion: 'Santa Cruz',
  fechaSubasta: null,
  finSubastaUtc: null,
  estadoSubasta: null,
  banderasSubasta: null,
  danoPrincipal: null,
  danoSecundario: null,
  notaSubasta: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
}

describe('RejillaVehiculos', () => {
  it('con varios grupos pone un encabezado h2 por grupo, subastas primero', () => {
    render(
      <RejillaVehiculos
        grupos={[
          { clave: 'subastas-abiertas', vehiculos: [usa] },
          { clave: 'inventario-sin-remate', vehiculos: [oficina] },
        ]}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Subastas abiertas · 1',
      'Inventario sin remate · 1',
    ])
  })

  it('con un solo grupo no hay encabezado', () => {
    render(<RejillaVehiculos grupos={[{ clave: 'inventario-sin-remate', vehiculos: [oficina] }]} />)
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('sin agrupar (orden por precio) no hay encabezado y el orden queda intacto', () => {
    render(<RejillaVehiculos grupos={[{ clave: 'todos', vehiculos: [oficina, usa] }]} />)
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    const enlaces = screen.getAllByRole('link').map((a) => a.textContent)
    expect(enlaces).toEqual(['Honda Civic', 'Toyota Hilux'])
  })

  it('la tarjeta de subasta abierta lleva el badge rojo y la de stock no', () => {
    const { container } = render(
      <RejillaVehiculos
        grupos={[
          { clave: 'subastas-abiertas', vehiculos: [usa] },
          { clave: 'inventario-sin-remate', vehiculos: [oficina] },
        ]}
      />,
    )
    const rojos = container.querySelectorAll('[data-zona="foto"] .bg-rojo')
    expect(rojos).toHaveLength(1)
    expect(rojos[0]).toHaveTextContent(/^[12]d \d+h$/)
  })
})
