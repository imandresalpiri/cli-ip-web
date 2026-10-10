import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mapearFilaVehiculo } from '@/entities/vehiculo/mapper'
import { filaBase } from '@/entities/vehiculo/mapper.fixtures'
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

  it('con precioHastaUsd y precioBobHasta muestra el rango real en las dos monedas', () => {
    renderPanel(
      vehiculoOficina({
        precioUsd: 18000,
        precioHastaUsd: 22000,
        precioBob: 128000,
        precioBobHasta: 149000,
      }),
      { mostrarBob: true },
    )
    expect(screen.getByText('$us 18.000 – 22.000')).toBeInTheDocument()
    expect(screen.getByText('Bs 128.000 – 149.000')).toBeInTheDocument()
  })

  it('muestra valorMercadoUsaUsd solo cuando existe', () => {
    renderPanel(vehiculoUsa({ valorMercadoUsaUsd: 24900 }))
    expect(screen.getByText('Valor de mercado EE. UU.')).toBeInTheDocument()
  })

  it('no muestra fila de referencia para china/oficina', () => {
    renderPanel(vehiculoOficina())
    expect(screen.queryByText('Valor de mercado EE. UU.')).not.toBeInTheDocument()
  })

  it('oficina dice dónde está: «Disponible · ciudad», y no repite la ciudad debajo', () => {
    renderPanel(vehiculoOficina({ ubicacion: 'Santa Cruz' }))
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
    expect(screen.queryByText('Santa Cruz')).not.toBeInTheDocument()
  })

  it('oficina sin ubicación dice solo «Disponible»', () => {
    renderPanel(vehiculoOficina({ ubicacion: null }))
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('usa conserva el patio de la subasta en la cabecera y no lleva chip de stock', () => {
    renderPanel(vehiculoUsa({ ubicacion: 'Copart · Houston, TX' }))
    expect(screen.getByText('Copart · Houston, TX')).toBeInTheDocument()
    expect(screen.queryByText(/Disponible/)).not.toBeInTheDocument()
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

describe('PanelAccion — precio', () => {
  describe.each(['usa', 'china', 'oficina'] as const)('%s, desde la fila del CRM', (origen) => {
    it('con holgura 0 la ficha muestra un solo número en las dos monedas', () => {
      const fila = filaBase(origen, {
        precio_usd: 14500,
        precio_hasta_usd: 14500,
        precio_bob: 100920,
        precio_bob_hasta: 100920,
      })
      renderPanel(mapearFilaVehiculo(fila), { mostrarBob: true })
      expect(screen.getByText('$us 14.500')).toBeInTheDocument()
      expect(screen.getByText('Bs 100.920')).toBeInTheDocument()
      expect(screen.queryByText(/–/)).not.toBeInTheDocument()
    })

    it('con holgura mayor que 0 la ficha muestra el rango en las dos monedas', () => {
      const fila = filaBase(origen, {
        precio_usd: 14500,
        precio_hasta_usd: 16800,
        precio_bob: 100920,
        precio_bob_hasta: 116900,
      })
      renderPanel(mapearFilaVehiculo(fila), { mostrarBob: true })
      expect(screen.getByText('$us 14.500 – 16.800')).toBeInTheDocument()
      expect(screen.getByText('Bs 100.920 – 116.900')).toBeInTheDocument()
    })
  })

  it('sin precio dice «Consultar precio» y no pinta bolivianos, con o sin techo', () => {
    renderPanel(vehiculoOficina({ precioUsd: null, precioHastaUsd: 21500, precioBob: 0 }), {
      mostrarBob: true,
    })
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
    expect(screen.queryByText(/^Bs /)).not.toBeInTheDocument()
  })
})
