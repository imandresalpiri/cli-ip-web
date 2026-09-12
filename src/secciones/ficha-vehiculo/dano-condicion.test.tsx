import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehiculoUsa } from '@/entities/vehiculo/tipos'
import { DanoCondicion } from './dano-condicion'

function vehiculoUsa(campos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    origen: 'usa',
    id: 'id-1',
    slug: 'slug-1',
    titulo: 'Vehículo de prueba',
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
    marca: null,
    modelo: null,
    precioUsd: null,
    precioNota: null,
    destacado: false,
    imagen: null,
    imagenes: [],
    descripcion: null,
    condicion: null,
    publicadoEn: '2026-01-01T00:00:00Z',
    actualizadoEn: '2026-01-01T00:00:00Z',
    precioBob: null,
    categoria: null,
    negociable: null,
    aceptaPermuta: null,
    compraInmediataUsd: null,
    valorMercadoUsaUsd: null,
    lote: null,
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
    vinParcial: null,
    ...campos,
  }
}

describe('DanoCondicion', () => {
  it('omite las celdas de texto sin dato', () => {
    render(
      <DanoCondicion
        vehiculo={vehiculoUsa({
          danoPrincipal: 'Frontal',
          danoSecundario: null,
          codigoTitulo: null,
        })}
      />,
    )

    expect(screen.getByText('Frontal')).toBeInTheDocument()
    expect(screen.queryByText('Daño secundario')).not.toBeInTheDocument()
    expect(screen.queryByText('Código de título')).not.toBeInTheDocument()
  })

  it('siempre muestra enciende y anda / tiene llave, incluso en null', () => {
    render(<DanoCondicion vehiculo={vehiculoUsa({ enciendeYAnda: null, tieneLlave: false })} />)

    expect(screen.getByText('Enciende y anda')).toBeInTheDocument()
    expect(screen.getByText('Tiene llave')).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('NO')).toBeInTheDocument()
  })

  it('muestra las banderas de subasta como píldoras', () => {
    render(<DanoCondicion vehiculo={vehiculoUsa({ banderasSubasta: ['Salvage', 'Inundado'] })} />)

    expect(screen.getByText('Salvage')).toBeInTheDocument()
    expect(screen.getByText('Inundado')).toBeInTheDocument()
  })
})
