import { render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type {
  Vehiculo,
  VehiculoChina,
  VehiculoOficina,
  VehiculoUsa,
} from '@/entities/vehiculo/tipos'
import { ListaVehiculos } from './lista-vehiculos'

const DIA = 86_400_000

function usa(datos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    origen: 'usa',
    id: '1',
    slug: 'nissan-frontier-pro4x-2021',
    titulo: 'Nissan Frontier Crew Cab PRO4X 4x4 automática',
    anio: 2021,
    color: null,
    km: 48200,
    transmision: 'automatic',
    combustible: 'Gasolina',
    carroceria: null,
    traccion: null,
    motor: null,
    cilindros: null,
    tipo: null,
    marca: 'Nissan',
    modelo: 'Frontier',
    precioUsd: 28900,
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
    ubicacion: 'TX - Houston',
    fechaSubasta: null,
    finSubastaUtc: new Date(Date.now() + 3 * DIA).toISOString(),
    estadoSubasta: null,
    banderasSubasta: null,
    danoPrincipal: 'Front End',
    danoSecundario: null,
    codigoTitulo: 'SALVAGE',
    enciendeYAnda: true,
    tieneLlave: false,
    notaSubasta: null,
    ...datos,
  }
}

function oficina(datos: Partial<VehiculoOficina> = {}): VehiculoOficina {
  return {
    ...usa(),
    origen: 'oficina',
    id: '2',
    slug: 'honda-civic-2021',
    titulo: 'Honda Civic 2021',
    transmision: 'cvt',
    combustible: 'gasoline',
    ubicacion: 'Santa Cruz',
    valorMercadoUsaUsd: null,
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
    negociable: null,
    aceptaPermuta: null,
    ...datos,
  }
}

function china(datos: Partial<VehiculoChina> = {}): VehiculoChina {
  return {
    ...oficina(),
    origen: 'china',
    id: '3',
    slug: 'byd-dolphin',
    titulo: 'BYD Dolphin',
    categoria: null,
    negociable: null,
    aceptaPermuta: null,
    ubicacion: null,
    condicion: 'new',
    ...datos,
  }
}

const casilla = (id: string, etiqueta: string) => (
  <a
    href="#comparar"
    role="checkbox"
    aria-checked={false}
    aria-label={`Comparar ${etiqueta}`}
    data-id={id}
  />
)

function renderLista(vehiculos: Vehiculo[], conCasilla = true) {
  return render(
    <ListaVehiculos
      grupos={[{ clave: 'todos', vehiculos }]}
      casillaComparar={conCasilla ? casilla : undefined}
    />,
  )
}

describe('ListaVehiculos — título, enlace y casilla', () => {
  it('el título usa hasta dos renglones: line-clamp-2, nunca truncate de una línea', () => {
    renderLista([usa()])
    const enlace = screen.getByRole('link', { name: /Nissan Frontier/ })
    expect(enlace).toHaveClass('line-clamp-2')
    expect(enlace).not.toHaveClass('truncate')
  })

  it('el enlace estirado cubre la fila y la casilla es hermana, nunca anidada', () => {
    renderLista([usa()])
    const enlace = screen.getByRole('link', { name: /Nissan Frontier/ })
    const casillaEl = screen.getByRole('checkbox', { name: /Comparar Nissan Frontier/ })
    expect(enlace).toHaveClass('after:absolute', 'after:inset-0')
    expect(enlace).not.toContainElement(casillaEl)
    expect(casillaEl.closest('a:not([role="checkbox"])')).toBeNull()
  })

  it('el HTML servido no anida un <a> dentro de otro', () => {
    const html = renderToStaticMarkup(
      <ListaVehiculos
        grupos={[{ clave: 'todos', vehiculos: [usa(), oficina(), china()] }]}
        casillaComparar={casilla}
      />,
    )
    let profundidad = 0
    let maxima = 0
    for (const etiqueta of html.matchAll(/<(\/?)a[\s>]/g)) {
      profundidad += etiqueta[1] === '/' ? -1 : 1
      maxima = Math.max(maxima, profundidad)
    }
    expect(profundidad).toBe(0)
    expect(maxima).toBe(1)
  })

  it('sin casillaComparar la fila no lleva casilla', () => {
    renderLista([usa()], false)
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})

describe('ListaVehiculos — datos', () => {
  it('muestra año, km, transmisión y combustible en español, y el patio de la subasta', () => {
    renderLista([usa()])
    const fila = screen.getByRole('listitem')
    expect(within(fila).getByText(/2021/)).toBeInTheDocument()
    expect(within(fila).getByText(/48\.200 km/)).toBeInTheDocument()
    expect(within(fila).getByText(/Automática/)).toBeInTheDocument()
    expect(within(fila).getByText(/Gasolina/)).toBeInTheDocument()
    expect(within(fila).getByText(/TX - Houston/)).toBeInTheDocument()
    expect(within(fila).queryByText(/automatic/)).not.toBeInTheDocument()
  })

  it('traduce el combustible del enum del CRM en oficina («gasoline»)', () => {
    renderLista([oficina()])
    expect(screen.getByText(/Gasolina/)).toBeInTheDocument()
    expect(screen.queryByText(/gasoline/)).not.toBeInTheDocument()
  })

  it('la ciudad de oficina va en el chip, no como patio de subasta', () => {
    renderLista([oficina()])
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
  })

  it('usa muestra la condición completa: daño, código de título y los dos badges', () => {
    renderLista([usa()])
    expect(screen.getByText('Front End')).toBeInTheDocument()
    expect(screen.getByText('SALVAGE')).toBeInTheDocument()
    expect(screen.getByText('✓ Enciende y anda')).toBeInTheDocument()
    expect(screen.getByText('✕ Sin llave')).toBeInTheDocument()
  })

  it('china dice su promesa de origen y su chip «0 km»', () => {
    renderLista([china()])
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
    expect(screen.getByText('0 km')).toBeInTheDocument()
  })

  it('el precio sin techo es el rango de respaldo, con su etiqueta «Puesto en Bolivia»', () => {
    renderLista([usa({ precioUsd: 21400 })])
    expect(screen.getByText('Puesto en Bolivia')).toBeInTheDocument()
    expect(screen.getByText('$us 19.300 – 24.000')).toBeInTheDocument()
  })

  it('con valor de mercado lo muestra etiquetado, arriba del ancla', () => {
    renderLista([usa({ valorMercadoUsaUsd: 24900 })])
    expect(screen.getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
  })
})

describe('ListaVehiculos — estado de remate', () => {
  it('una subasta abierta muestra el badge rojo con el tiempo restante', () => {
    const { container } = renderLista([usa()])
    expect(container.querySelector('.bg-rojo')).toHaveTextContent(/^[23]d \d+h$/)
  })

  it('sin fecha dice «Sin fecha» y no pinta badge rojo', () => {
    const { container } = renderLista([usa({ finSubastaUtc: null })])
    expect(screen.getByText('Sin fecha')).toBeInTheDocument()
    expect(container.querySelector('.bg-rojo')).toBeNull()
  })

  it('una subasta cerrada dice «Cerrada» y no pinta badge rojo', () => {
    const { container } = renderLista([
      usa({ finSubastaUtc: new Date(Date.now() - DIA).toISOString() }),
    ])
    expect(screen.getByText('Cerrada')).toBeInTheDocument()
    expect(container.querySelector('.bg-rojo')).toBeNull()
  })

  it('el badge rojo no aparece en stock', () => {
    const { container } = renderLista([oficina(), china()])
    expect(container.querySelector('.bg-rojo')).toBeNull()
    expect(screen.queryByText('Stock')).not.toBeInTheDocument()
  })
})

describe('ListaVehiculos — grupos de remate', () => {
  it('con varios grupos cada uno lleva un h2 con su título y su conteo', () => {
    render(
      <ListaVehiculos
        grupos={[
          {
            clave: 'subastas-abiertas',
            vehiculos: [usa({ id: '1' }), usa({ id: '4', slug: 'b' })],
          },
          { clave: 'inventario-sin-remate', vehiculos: [oficina()] },
        ]}
      />,
    )
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titulos).toEqual(['Subastas abiertas · 2', 'Inventario sin remate · 1'])
    expect(screen.getAllByRole('region')).toHaveLength(2)
  })

  it('con un solo grupo no hay encabezado', () => {
    render(<ListaVehiculos grupos={[{ clave: 'inventario-sin-remate', vehiculos: [oficina()] }]} />)
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })
})
