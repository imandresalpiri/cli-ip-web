import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TarjetaVehiculo, type LoteVehiculo } from './tarjeta-vehiculo'

const OFICINA: LoteVehiculo = {
  id: '1',
  slug: 'hyundai-tucson-2023',
  origen: 'oficina',
  titulo: 'Hyundai Tucson 2023',
  imagen: 'https://ejemplo.test/tucson.jpg',
  precioUsd: 21400,
  precioHastaUsd: null,
  precioNota: null,
  valorMercadoUsaUsd: null,
  condicion: 'used',
  ubicacion: 'Santa Cruz',
  enciendeYAnda: null,
  tieneLlave: null,
  estado: 'stock-oficina',
  badge: null,
  detalle: '2023 · Automática',
}

const CHINA: LoteVehiculo = {
  ...OFICINA,
  id: '2',
  slug: 'byd-atto-3',
  origen: 'china',
  titulo: 'BYD Atto 3',
  condicion: 'new',
  ubicacion: null,
  estado: 'stock-china',
  detalle: null,
}

function pintar(vehiculo: LoteVehiculo) {
  return render(
    <ul>
      <TarjetaVehiculo vehiculo={vehiculo} variante="compacta" />
    </ul>,
  )
}

describe('TarjetaVehiculo compacta — foto', () => {
  it('con foto: lazy, async y con medidas explícitas, para no competir con la del hero', () => {
    pintar(OFICINA)
    const foto = screen.getByRole('img', { name: 'Hyundai Tucson 2023' })
    expect(foto).toHaveAttribute('src', 'https://ejemplo.test/tucson.jpg')
    expect(foto).toHaveAttribute('loading', 'lazy')
    expect(foto).toHaveAttribute('decoding', 'async')
    expect(foto).toHaveAttribute('width', '320')
    expect(foto).toHaveAttribute('height', '240')
    expect(foto).not.toHaveAttribute('fetchpriority')
  })

  it('la foto ocupa el 40 % de la tarjeta y lleva las marcas de esquina', () => {
    const { container } = pintar(OFICINA)
    const zona = container.querySelector('[data-zona="foto"]')
    expect(zona).toHaveClass('basis-2/5', 'shrink-0', 'remate-esquinas-foto')
    expect(zona?.parentElement).toHaveClass('flex')
  })

  it('sin foto dice «Sin foto» y no deja un <img> roto', () => {
    const { container } = pintar({ ...OFICINA, imagen: null })
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('Sin foto')).toBeInTheDocument()
    // La tarjeta sigue entera: título, chip y precio.
    expect(screen.getByRole('link', { name: 'Hyundai Tucson 2023' })).toBeInTheDocument()
    expect(screen.getByText('$us 19.300 – 24.000')).toBeInTheDocument()
  })
})

describe('TarjetaVehiculo compacta — origen en el chip del cuerpo', () => {
  it('oficina con ciudad dice «Oficina · ciudad», fuera de la foto', () => {
    const { container } = pintar(OFICINA)
    const chip = screen.getByText('Oficina · Santa Cruz')
    expect(container.querySelector('[data-zona="foto"]')).not.toContainElement(chip)
    expect(chip).toHaveAttribute('title', 'Oficina · Santa Cruz')
    // Un solo chip: el de «Disponible · ciudad» de la rejilla no se repite.
    expect(screen.queryByText(/^Disponible/u)).not.toBeInTheDocument()
  })

  it('oficina sin ciudad, o con la ciudad en blanco, dice «Oficina · Disponible»', () => {
    const { unmount } = pintar({ ...OFICINA, ubicacion: null })
    expect(screen.getByText('Oficina · Disponible')).toBeInTheDocument()
    unmount()

    pintar({ ...OFICINA, ubicacion: '   ' })
    expect(screen.getByText('Oficina · Disponible')).toBeInTheDocument()
  })

  it('una ciudad larga se recorta en una línea, y queda entera en el title', () => {
    pintar({ ...OFICINA, ubicacion: 'Santa Cruz — Patio central' })
    const chip = screen.getByText('Oficina · Santa Cruz — Patio central')
    expect(chip).toHaveClass('truncate', 'max-w-full')
    expect(chip).toHaveAttribute('title', 'Oficina · Santa Cruz — Patio central')
  })

  it('China nueva dice «China · 0 km» y su promesa de origen', () => {
    pintar(CHINA)
    expect(screen.getByText('China · 0 km')).toBeInTheDocument()
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('China usada no inventa un kilometraje: dice solo el origen', () => {
    pintar({ ...CHINA, condicion: 'used' })
    expect(screen.getByText('Catálogo China')).toBeInTheDocument()
    expect(screen.queryByText(/0 km$/u)).not.toBeInTheDocument()
  })
})

describe('TarjetaVehiculo compacta — precio', () => {
  it('muestra el precio como rango, a 1.2rem como tope y con su etiqueta delante', () => {
    pintar(OFICINA)
    const precio = screen.getByText('$us 19.300 – 24.000')
    expect(precio).toHaveClass('text-[clamp(1rem,4.6vw,1.2rem)]', 'tabular-nums')
    expect(screen.getByText('Puesto en Bolivia').compareDocumentPosition(precio)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('con techo publicado muestra el rango real', () => {
    pintar({ ...OFICINA, precioUsd: 18000, precioHastaUsd: 22000 })
    expect(screen.getByText('$us 18.000 – 22.000')).toBeInTheDocument()
  })

  it('sin precio dice «Consultar precio», con el mismo peso: nunca $0 ni un guion', () => {
    const { container } = pintar({ ...OFICINA, precioUsd: null })
    expect(screen.getByText('Consultar precio')).toHaveClass(
      'text-[clamp(1rem,4.6vw,1.2rem)]',
      'font-bold',
    )
    expect(container.textContent).not.toMatch(/\$us 0\b|—|!/u)
  })

  it('la nota de precio va debajo cuando viene', () => {
    pintar({ ...OFICINA, precioNota: 'Precio estimado' })
    expect(screen.getByText('Precio estimado')).toBeInTheDocument()
  })
})

describe('TarjetaVehiculo compacta — cuerpo', () => {
  it('toda la tarjeta lleva a la ficha, con un enlace estirado en el título', () => {
    pintar(OFICINA)
    const enlace = screen.getByRole('link', { name: 'Hyundai Tucson 2023' })
    expect(enlace).toHaveAttribute('href', '/vehiculos/oficina/hyundai-tucson-2023')
    expect(enlace).toHaveClass('after:absolute', 'after:inset-0')
  })

  it('lleva la línea de datos cuando viene, y nada inventado cuando no', () => {
    const { unmount } = pintar(OFICINA)
    expect(screen.getByText('2023 · Automática')).toBeInTheDocument()
    unmount()

    const { container } = pintar({ ...OFICINA, detalle: null })
    expect(container.querySelector('p.font-mono')).toBeNull()
  })

  it('no tiene casilla de comparar ni badge de cierre, aunque se los pasen', () => {
    render(
      <ul>
        <TarjetaVehiculo
          vehiculo={{ ...OFICINA, badge: { urgente: true, texto: '9h 12m' } }}
          variante="compacta"
          casillaComparar={<input type="checkbox" aria-label="Comparar" />}
        />
      </ul>,
    )
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.queryByText('9h 12m')).not.toBeInTheDocument()
  })

  it('sin la prop sigue siendo la tarjeta de rejilla de siempre', () => {
    const { container } = render(
      <ul>
        <TarjetaVehiculo vehiculo={OFICINA} />
      </ul>,
    )
    expect(container.querySelector('[data-zona="foto"]')).toHaveClass('aspect-4/3')
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
    expect(screen.queryByText('Oficina · Santa Cruz')).not.toBeInTheDocument()
  })
})
