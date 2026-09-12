import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Vehiculo, VehiculoOficina, VehiculoUsa } from '@/entities/vehiculo/tipos'
import { formatearPrecioBob } from '@/shared/precio'
import { PanelAccion } from './panel-accion'

function vehiculoOficina(campos: Partial<VehiculoOficina> = {}): VehiculoOficina {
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

function vehiculoUsa(campos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    ...vehiculoOficina(),
    origen: 'usa',
    precioBob: null,
    categoria: null,
    negociable: null,
    aceptaPermuta: null,
    ...campos,
  }
}

function renderPanel(
  vehiculo: Vehiculo,
  props: Partial<{ mostrarBob: boolean; enComparador: boolean; compararLleno: boolean }> = {},
) {
  return render(
    <PanelAccion
      vehiculo={vehiculo}
      mostrarBob={props.mostrarBob ?? false}
      botonContacto={<button type="button">Contactar</button>}
      enComparador={props.enComparador ?? false}
      compararLleno={props.compararLleno ?? false}
      compararHref="/vehiculos/oficina/slug-1?comparar=oficina%3Aslug-1"
    />,
  )
}

describe('PanelAccion', () => {
  it('renderiza un solo h1 con el título del vehículo', () => {
    renderPanel(vehiculoOficina())
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vehículo de prueba')
  })

  it('muestra el precio en bolivianos cuando mostrarBob es true y precioBob existe', () => {
    renderPanel(vehiculoOficina({ precioBob: 150000 }), { mostrarBob: true })
    expect(screen.getByText(formatearPrecioBob(150000)!)).toBeInTheDocument()
  })

  it('no muestra el precio en bolivianos cuando mostrarBob es false', () => {
    renderPanel(vehiculoOficina({ precioBob: 150000 }), { mostrarBob: false })
    expect(screen.queryByText(/^Bs /)).not.toBeInTheDocument()
  })

  it('muestra compraInmediataUsd y valorMercadoUsaUsd solo cuando existen', () => {
    renderPanel(vehiculoUsa({ compraInmediataUsd: 12500, valorMercadoUsaUsd: null }))
    expect(screen.getByText('Compra inmediata')).toBeInTheDocument()
    expect(screen.queryByText('Valor de mercado EE. UU.')).not.toBeInTheDocument()
  })

  it('no muestra filas de referencia para china/oficina', () => {
    renderPanel(vehiculoOficina())
    expect(screen.queryByText('Compra inmediata')).not.toBeInTheDocument()
    expect(screen.queryByText('Valor de mercado EE. UU.')).not.toBeInTheDocument()
  })

  it('no muestra cabecera de lote/sede-fecha ni el arco para oficina', () => {
    renderPanel(vehiculoOficina({ ubicacion: null, fechaSubasta: null }))
    expect(screen.queryByText(/^Lote /)).not.toBeInTheDocument()
  })

  it('muestra "Comparador lleno" cuando compararLleno es true', () => {
    renderPanel(vehiculoOficina(), { compararLleno: true })
    expect(screen.getByText('Comparador lleno')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('ofrece "Agregar" o "Quitar" del comparador según enComparador', () => {
    renderPanel(vehiculoOficina(), { enComparador: false })
    expect(screen.getByRole('link', { name: 'Agregar al comparador' })).toBeInTheDocument()
  })
})
