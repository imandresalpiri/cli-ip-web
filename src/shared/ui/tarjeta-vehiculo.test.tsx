import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TarjetaVehiculo, type LoteVehiculo } from './tarjeta-vehiculo'

const BASE: LoteVehiculo = {
  id: '1',
  slug: 'toyota-hilux-2020',
  origen: 'usa',
  titulo: 'Toyota Hilux 2020',
  imagen: null,
  precioUsd: null,
  precioNota: null,
  compraInmediataUsd: null,
  valorMercadoUsaUsd: null,
  condicion: null,
  ubicacion: null,
  enciendeYAnda: null,
  tieneLlave: null,
  badge: null,
}

describe('TarjetaVehiculo — precio', () => {
  it('sin precioUsd dice "Consultar precio", nunca $0 ni un guion', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 0 }} />)
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })

  it('con precioUsd muestra el rango puesto en Bolivia con su etiqueta', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 21400 }} />)
    expect(screen.getByText('Puesto en Bolivia')).toBeInTheDocument()
    expect(screen.getByText('$us 19.300 – 24.000')).toBeInTheDocument()
  })

  it('sin nivel de referencia no muestra ningún renglón de arriba', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 21400 }} />)
    expect(screen.queryByText(/Valor de mercado/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Compra inmediata/)).not.toBeInTheDocument()
  })

  it('con valorMercadoUsaUsd lo muestra etiquetado, nunca como el precio del lote', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, valorMercadoUsaUsd: 24900 }} />)
    expect(screen.getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
    expect(screen.getByText(/\$us 24\.900/)).toBeInTheDocument()
  })

  it('con los dos datos de referencia muestra los dos renglones', () => {
    render(
      <TarjetaVehiculo
        vehiculo={{
          ...BASE,
          valorMercadoUsaUsd: 24900,
          compraInmediataUsd: 18810,
          precioUsd: 30200,
        }}
      />,
    )
    expect(screen.getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
    expect(screen.getByText(/Compra inmediata en subasta/)).toBeInTheDocument()
  })

  it('sin precioUsd pero con referencia, el rango de subasta nunca sube al lugar del ancla', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, compraInmediataUsd: 18810 }} />)
    expect(screen.getByText(/Compra inmediata en subasta/)).toBeInTheDocument()
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })

  it('precioNota se muestra debajo del ancla cuando viene', () => {
    render(
      <TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 21400, precioNota: 'Precio estimado' }} />,
    )
    expect(screen.getByText('Precio estimado')).toBeInTheDocument()
  })
})

describe('TarjetaVehiculo — origen', () => {
  it('china con condicion new muestra el chip "0 km" y su promesa de origen', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'china', condicion: 'new' }} />)
    expect(screen.getByText('0 km')).toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('china sin condicion new no inventa un kilometraje, pero sigue con su promesa', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'china', condicion: 'used' }} />)
    expect(screen.queryByText('0 km')).not.toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('china nunca muestra los badges de condición de usa', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'china', condicion: 'new' }} />)
    expect(screen.queryByText(/Enciende y anda/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Con llave/)).not.toBeInTheDocument()
  })

  it('oficina siempre muestra "Disponible"', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'oficina' }} />)
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('oficina con ubicación la muestra en vez de una promesa (que hoy es null)', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'oficina', ubicacion: 'Santa Cruz' }} />)
    expect(screen.getByText('Santa Cruz')).toBeInTheDocument()
  })

  it('usa muestra los dos badges de condición dichos con palabras, no SÍ/NO sueltos', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, enciendeYAnda: true, tieneLlave: false }} />)
    expect(screen.getByText('✓ Enciende y anda')).toBeInTheDocument()
    expect(screen.getByText('✕ Sin llave')).toBeInTheDocument()
  })
})

describe('TarjetaVehiculo — casos límite', () => {
  it('sin imagen no rompe: título y precio siguen en su lugar', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, imagen: null, precioUsd: 21400 }} />)
    expect(screen.getByRole('link', { name: 'Toyota Hilux 2020' })).toBeInTheDocument()
    expect(screen.getByText('$us 19.300 – 24.000')).toBeInTheDocument()
  })

  it('el título lleva el enlace estirado y la casilla de comparar es hermana, no anidada', () => {
    render(
      <TarjetaVehiculo
        vehiculo={BASE}
        casillaComparar={<input type="checkbox" aria-label="Comparar Toyota Hilux 2020" />}
      />,
    )
    const enlace = screen.getByRole('link', { name: 'Toyota Hilux 2020' })
    const casilla = screen.getByRole('checkbox', { name: 'Comparar Toyota Hilux 2020' })
    expect(enlace).toHaveClass('after:absolute')
    expect(enlace).not.toContainElement(casilla)
  })
})
