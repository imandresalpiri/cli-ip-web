import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehiculoOficina, VehiculoUsa } from '@/entities/vehiculo/tipos'
import { TablaComparacion } from './tabla-comparacion'

const AHORA_MS = Date.parse('2026-10-09T12:00:00Z')

function vehiculoUsa(campos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    origen: 'usa',
    id: 'id-usa',
    slug: 'toyota-corolla-2021',
    titulo: 'Toyota Corolla 2021',
    anio: 2021,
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
    imagen: 'https://fotos.test/corolla.webp',
    imagenes: ['https://fotos.test/corolla.webp'],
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
    finSubastaUtc: '2026-10-20T00:00:00.000Z',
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
    ...vehiculoUsa(),
    origen: 'oficina',
    id: 'id-oficina',
    slug: 'nissan-frontier-pro4x',
    titulo: 'Nissan Frontier PRO4X',
    ubicacion: 'Santa Cruz',
    finSubastaUtc: null,
    ...campos,
  } as VehiculoOficina
}

function cabeceras() {
  const tabla = screen.getByRole('table')
  const encabezado = tabla.querySelector('thead')
  if (!encabezado) throw new Error('la tabla no tiene thead')
  return within(encabezado)
}

describe('TablaComparacion — ancho', () => {
  it('declara width 100% con layout fijo: sin ancho, el navegador ignora table-fixed', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    const tabla = screen.getByRole('table')
    expect(tabla).toHaveClass('w-full')
    expect(tabla).toHaveClass('table-fixed')
  })

  it('reserva un mínimo por columna para que tres lotes desplacen en vez de apretarse', () => {
    const tres = [
      vehiculoUsa(),
      vehiculoOficina(),
      vehiculoUsa({ id: 'id-3', slug: 'otro', titulo: 'Otro' }),
    ]
    render(<TablaComparacion vehiculos={tres} ahoraMs={AHORA_MS} />)
    expect(screen.getByRole('table')).toHaveStyle({ minWidth: '448px' })
  })
})

describe('TablaComparacion — foto de cabecera', () => {
  it('con imagen: carga inmediata y con dimensiones explícitas', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    const fotos = cabeceras().getAllByRole('img')
    expect(fotos).toHaveLength(2)
    for (const foto of fotos) {
      expect(foto).toHaveAttribute('loading', 'eager')
      expect(foto).not.toHaveAttribute('decoding', 'async')
      expect(foto).toHaveAttribute('width', '128')
      expect(foto).toHaveAttribute('height', '96')
    }
  })

  it('sin imagen: dice «Sin foto» en texto y no deja una caja vacía sin <img>', () => {
    const sinFoto = vehiculoOficina({ imagen: null, imagenes: [] })
    render(<TablaComparacion vehiculos={[vehiculoUsa(), sinFoto]} ahoraMs={AHORA_MS} />)

    expect(
      within(cabeceras().getByRole('columnheader', { name: /Nissan Frontier/ })).getByText(
        'Sin foto',
      ),
    ).toBeVisible()
    // Solo el lote con imagen dibuja un <img>.
    expect(cabeceras().getAllByRole('img')).toHaveLength(1)
    expect(cabeceras().getByRole('img', { name: 'Toyota Corolla 2021' })).toBeInTheDocument()
  })

  it('«Sin foto» no aparece en el lote que sí tiene imagen', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(screen.queryByText('Sin foto')).not.toBeInTheDocument()
  })
})
