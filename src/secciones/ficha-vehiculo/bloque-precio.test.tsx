import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehiculoOficina } from '@/entities/vehiculo/tipos'
import { formatearPrecioBob } from '@/shared/precio'
import { BloquePrecio } from './bloque-precio'

function vehiculoOficina(precioBob: number | null): VehiculoOficina {
  return {
    origen: 'oficina',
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
    precioUsd: 21400,
    precioNota: null,
    destacado: false,
    imagen: null,
    imagenes: [],
    descripcion: null,
    condicion: null,
    publicadoEn: '2026-01-01T00:00:00Z',
    actualizadoEn: '2026-01-01T00:00:00Z',
    precioBob,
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
  }
}

describe('BloquePrecio', () => {
  it('muestra el precio en bolivianos cuando mostrarBob es true y precioBob existe', () => {
    const vehiculo = vehiculoOficina(150000)
    render(<BloquePrecio vehiculo={vehiculo} mostrarBob botonContacto={null} />)

    expect(screen.getByText(formatearPrecioBob(150000)!)).toBeInTheDocument()
  })

  it('no muestra el precio en bolivianos cuando mostrarBob es false, aunque precioBob exista', () => {
    const vehiculo = vehiculoOficina(150000)
    render(<BloquePrecio vehiculo={vehiculo} mostrarBob={false} botonContacto={null} />)

    expect(screen.queryByText(formatearPrecioBob(150000)!)).not.toBeInTheDocument()
  })

  it('no muestra el precio en bolivianos cuando precioBob es null, aunque mostrarBob sea true', () => {
    const vehiculo = vehiculoOficina(null)
    render(<BloquePrecio vehiculo={vehiculo} mostrarBob botonContacto={null} />)

    expect(screen.queryByText(/^Bs /)).not.toBeInTheDocument()
  })
})
