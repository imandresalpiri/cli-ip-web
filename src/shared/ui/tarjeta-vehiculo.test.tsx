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
  precioHastaUsd: null,
  precioNota: null,
  valorMercadoUsaUsd: null,
  condicion: null,
  ubicacion: null,
  enciendeYAnda: null,
  tieneLlave: null,
  estado: 'sin-fecha',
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
  })

  it('con valorMercadoUsaUsd lo muestra etiquetado, nunca como el precio del lote', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, valorMercadoUsaUsd: 24900 }} />)
    expect(screen.getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
    expect(screen.getByText(/\$us 24\.900/)).toBeInTheDocument()
  })

  it('sin precioUsd pero con referencia, el rango de subasta nunca sube al lugar del ancla', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, valorMercadoUsaUsd: 24900 }} />)
    expect(screen.getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })

  it('con precioHastaUsd muestra el rango real, sin el margen del precio único', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 18000, precioHastaUsd: 22000 }} />)
    expect(screen.getByText('$us 18.000 – 22.000')).toBeInTheDocument()
  })

  it.each([
    ['usa', 'sin-fecha'],
    ['china', 'stock-china'],
    ['oficina', 'stock-oficina'],
  ] as const)(
    '%s: con holgura 0 muestra un solo número, con holgura mayor un rango',
    (origen, estado) => {
      const { unmount } = render(
        <TarjetaVehiculo
          vehiculo={{ ...BASE, origen, estado, precioUsd: 14500, precioHastaUsd: 14500 }}
        />,
      )
      expect(screen.getByText('$us 14.500')).toBeInTheDocument()
      expect(screen.queryByText(/–/)).not.toBeInTheDocument()
      unmount()

      render(
        <TarjetaVehiculo
          vehiculo={{ ...BASE, origen, estado, precioUsd: 14500, precioHastaUsd: 16800 }}
        />,
      )
      expect(screen.getByText('$us 14.500 – 16.800')).toBeInTheDocument()
    },
  )

  it('con holgura 0 la tarjeta sigue diciendo «Puesto en Bolivia», nunca «$us 0»', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, precioUsd: 14500, precioHastaUsd: 14500 }} />)
    expect(screen.getByText('Puesto en Bolivia')).toBeInTheDocument()
    expect(screen.queryByText(/\$us 0\b/)).not.toBeInTheDocument()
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
    render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, origen: 'china', estado: 'stock-china', condicion: 'new' }}
      />,
    )
    expect(screen.getByText('0 km')).toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('china sin condicion new no inventa un kilometraje, pero sigue con su promesa', () => {
    render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, origen: 'china', estado: 'stock-china', condicion: 'used' }}
      />,
    )
    expect(screen.queryByText('0 km')).not.toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('china nunca muestra los badges de condición de usa', () => {
    render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, origen: 'china', estado: 'stock-china', condicion: 'new' }}
      />,
    )
    expect(screen.queryByText(/Enciende y anda/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Con llave/)).not.toBeInTheDocument()
  })

  it('oficina siempre muestra "Disponible"', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, origen: 'oficina', estado: 'stock-oficina' }} />)
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('oficina con ubicación dice «Disponible · ciudad» en el chip', () => {
    render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, origen: 'oficina', estado: 'stock-oficina', ubicacion: 'Santa Cruz' }}
      />,
    )
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
  })

  it('usa muestra los dos badges de condición dichos con palabras, no SÍ/NO sueltos', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, enciendeYAnda: true, tieneLlave: false }} />)
    expect(screen.getByText('✓ Enciende y anda')).toBeInTheDocument()
    expect(screen.getByText('✕ Sin llave')).toBeInTheDocument()
  })
})

describe('TarjetaVehiculo — sobre la foto', () => {
  const foto = (contenedor: HTMLElement) => contenedor.querySelector('[data-zona="foto"]')!

  it('el badge rojo aparece solo en el estado abierta', () => {
    const { container } = render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, estado: 'abierta', badge: { urgente: true, texto: '9h 12m' } }}
      />,
    )
    expect(foto(container)).toHaveTextContent('9h 12m')
  })

  it.each([
    ['sin-fecha', { urgente: false, texto: 'Sin fecha' }],
    ['cerrada', null],
  ] as const)('en %s no hay ningún badge rojo sobre la foto', (estado, badge) => {
    const { container } = render(<TarjetaVehiculo vehiculo={{ ...BASE, estado, badge }} />)
    expect(foto(container)).not.toHaveTextContent(/Sin fecha|Cerrada|\dh|\dm/)
    expect(foto(container).querySelector('.bg-rojo')).toBeNull()
  })

  it('«Sin fecha» pasa a la línea de condición, fuera de la foto', () => {
    const { container } = render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, estado: 'sin-fecha', badge: { urgente: false, texto: 'Sin fecha' } }}
      />,
    )
    expect(screen.getByText('Sin fecha')).toBeInTheDocument()
    expect(foto(container)).not.toContainElement(screen.getByText('Sin fecha'))
  })

  it('una subasta cerrada dice «Cerrada» en la línea de condición y no muestra cuenta regresiva', () => {
    const { container } = render(
      <TarjetaVehiculo vehiculo={{ ...BASE, estado: 'cerrada', badge: null }} />,
    )
    expect(screen.getByText('Cerrada')).toBeInTheDocument()
    expect(foto(container)).not.toContainElement(screen.getByText('Cerrada'))
  })

  it('«Stock» ya no aparece: china y oficina no pintan texto suelto sobre la foto', () => {
    const { container } = render(
      <TarjetaVehiculo
        vehiculo={{
          ...BASE,
          origen: 'oficina',
          estado: 'stock-oficina',
          badge: { urgente: false, texto: 'Stock' },
        }}
      />,
    )
    expect(screen.queryByText('Stock')).not.toBeInTheDocument()
    expect(foto(container).querySelector('.bg-rojo')).toBeNull()
  })

  it('ningún texto de la foto usa --tenue: todo lo que hay sobre ella lleva placa', () => {
    const { container } = render(
      <TarjetaVehiculo
        vehiculo={{ ...BASE, origen: 'oficina', estado: 'stock-oficina', ubicacion: 'Santa Cruz' }}
      />,
    )
    expect(foto(container).innerHTML).not.toContain('--tenue')
    expect(foto(container).querySelector('.bg-papel\\/90')).not.toBeNull()
  })

  it('el patio de la subasta de EE. UU. no se pinta en la tarjeta', () => {
    render(<TarjetaVehiculo vehiculo={{ ...BASE, ubicacion: 'Copart · Houston, TX' }} />)
    expect(screen.queryByText(/Houston/)).not.toBeInTheDocument()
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
