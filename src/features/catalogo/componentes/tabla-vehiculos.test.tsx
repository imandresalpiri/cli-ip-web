import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import type {
  Vehiculo,
  VehiculoChina,
  VehiculoOficina,
  VehiculoUsa,
} from '@/entities/vehiculo/tipos'
import { TablaVehiculos } from './tabla-vehiculos'

function vehiculo(datos: Partial<VehiculoUsa> = {}): VehiculoUsa {
  return {
    origen: 'usa',
    id: '1',
    slug: 'toyota-hilux-2020',
    titulo: 'Toyota Hilux 2020',
    anio: 2020,
    color: null,
    km: 50000,
    transmision: null,
    combustible: null,
    carroceria: null,
    traccion: null,
    motor: null,
    cilindros: null,
    tipo: null,
    marca: 'Toyota',
    modelo: 'Hilux',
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
    ...datos,
  }
}

const ESTADO: EstadoUrlCatalogo = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  anio: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
  q: null,
  pagina: 1,
  orden: 'cierre',
  comparar: null,
  vista: 'tabla',
}

function vehiculoOficina(datos: Partial<VehiculoOficina> = {}): VehiculoOficina {
  return {
    ...vehiculo(),
    origen: 'oficina',
    id: '2',
    slug: 'honda-civic-2021',
    titulo: 'Honda Civic 2021',
    negociable: null,
    aceptaPermuta: null,
    ubicacion: null,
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
    ...datos,
  }
}

function renderTabla(
  vehiculos: Vehiculo[],
  props: Partial<React.ComponentProps<typeof TablaVehiculos>> = {},
) {
  return render(
    <TablaVehiculos vehiculos={vehiculos} estado={ESTADO} basePath="/vehiculos" {...props} />,
  )
}

describe('TablaVehiculos — estructura', () => {
  it('tiene cuatro columnas, en el orden Vehículo, Puesto en Bolivia, Estado, Condición', () => {
    renderTabla([vehiculo()])
    const encabezados = screen
      .getAllByRole('columnheader')
      .map((th) => th.textContent.replace('↑', '').trim())
    expect(encabezados).toEqual(['Vehículo', 'Puesto en Bolivia', 'Estado', 'Condición'])
  })

  it('no tiene columna «Valor en origen» ni «Foto» ni «R&A / Llave»', () => {
    renderTabla([vehiculo({ valorMercadoUsaUsd: 24900 })])
    expect(screen.queryByRole('columnheader', { name: /Valor en origen/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Foto' })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: /R&A/ })).not.toBeInTheDocument()
  })

  it('el valor en origen baja a la celda del precio, etiquetado', () => {
    renderTabla([vehiculo({ valorMercadoUsaUsd: 24900 })])
    const fila = screen.getByRole('row', { name: /Toyota Hilux 2020/ })
    expect(within(fila).getByText(/Valor de mercado en EE\. UU\./)).toBeInTheDocument()
    expect(within(fila).getByText(/\$us 24\.900/)).toBeInTheDocument()
  })

  it('«Puesto en Bolivia» se dice una vez, en el encabezado, y no en cada celda', () => {
    renderTabla([vehiculo(), vehiculoOficina()])
    expect(screen.getAllByText('Puesto en Bolivia')).toHaveLength(1)
  })

  it('el título del vehículo es el encabezado de su fila (th scope="row")', () => {
    renderTabla([vehiculo()])
    const celda = screen.getByRole('rowheader')
    expect(celda).toHaveTextContent('Toyota Hilux 2020')
    expect(celda).toHaveAttribute('scope', 'row')
  })

  it('la región con scroll se nombra por su caption, con página y orden', () => {
    renderTabla([vehiculo()], { totalPaginas: 3 })
    const region = screen.getByRole('region', {
      name: 'Vehículos, página 1 de 3, ordenados por cierre más próximo',
    })
    expect(region).toHaveAttribute('tabindex', '0')
  })

  it('el rango de precio nunca es «$0» ni un guion: sin precio, «Consultar precio»', () => {
    renderTabla([vehiculo({ precioUsd: null })])
    expect(screen.getByText('Consultar precio')).toBeInTheDocument()
  })
})

describe('TablaVehiculos — orden por encabezado', () => {
  it('«Puesto en Bolivia» alterna a precio_desc cuando ya está en precio_asc, y vuelve a la página 1', () => {
    renderTabla([vehiculo()], { estado: { ...ESTADO, orden: 'precio_asc', pagina: 3 } })
    const th = screen.getByRole('columnheader', { name: /Puesto en Bolivia/ })
    expect(th).toHaveAttribute('aria-sort', 'ascending')
    const enlace = within(th).getByRole('link')
    expect(enlace).toHaveAttribute('href', '/vehiculos?orden=precio_desc&vista=tabla')
  })

  it('«Estado» ordena por cierre y lo marca con aria-sort cuando está activo', () => {
    renderTabla([vehiculo()])
    const th = screen.getByRole('columnheader', { name: /Estado/ })
    expect(th).toHaveAttribute('aria-sort', 'ascending')
  })

  it('con otro orden activo, «Estado» queda en none y «Condición» no es ordenable', () => {
    renderTabla([vehiculo()], { estado: { ...ESTADO, orden: 'anio' } })
    expect(screen.getByRole('columnheader', { name: /Estado/ })).toHaveAttribute(
      'aria-sort',
      'none',
    )
    expect(screen.getByRole('columnheader', { name: 'Condición' })).not.toHaveAttribute('aria-sort')
  })
})

describe('TablaVehiculos — estado y condición', () => {
  it('una subasta abierta muestra el tiempo restante', () => {
    const cierre = new Date(Date.now() + 5 * 86_400_000).toISOString()
    renderTabla([vehiculo({ finSubastaUtc: cierre })])
    expect(screen.getByText(/^[45]d \d+h$/)).toBeInTheDocument()
  })

  it('una subasta sin fecha dice «Sin fecha»', () => {
    renderTabla([vehiculo({ finSubastaUtc: null })])
    expect(screen.getByText('Sin fecha')).toBeInTheDocument()
  })

  it('una subasta ya cerrada dice «Cerrada», sin cuenta regresiva', () => {
    const cierre = new Date(Date.now() - 86_400_000).toISOString()
    renderTabla([vehiculo({ finSubastaUtc: cierre })])
    expect(screen.getByText('Cerrada')).toBeInTheDocument()
  })

  it('oficina dice «Disponible · ciudad» en Estado', () => {
    renderTabla([vehiculoOficina({ ubicacion: 'Santa Cruz' })])
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
  })

  it('usa muestra daño, código de título y los dos badges en Condición', () => {
    renderTabla([
      vehiculo({
        danoPrincipal: 'Front End',
        codigoTitulo: 'Salvage',
        enciendeYAnda: true,
        tieneLlave: false,
      }),
    ])
    expect(screen.getByText('Front End')).toBeInTheDocument()
    expect(screen.getByText('Salvage')).toBeInTheDocument()
    expect(screen.getByText('✓ Enciende y anda')).toBeInTheDocument()
    expect(screen.getByText('✕ Sin llave')).toBeInTheDocument()
  })

  it('china dice su promesa de origen en Condición', () => {
    const china: VehiculoChina = {
      ...vehiculoOficina(),
      origen: 'china',
      categoria: null,
      negociable: null,
      aceptaPermuta: null,
      ubicacion: null,
    }
    renderTabla([china])
    expect(screen.getByText('Unidad 0 km a pedido, directo de fábrica')).toBeInTheDocument()
  })

  it('oficina muestra negociable y permuta cuando vienen, y nada cuando no', () => {
    const { unmount } = renderTabla([vehiculoOficina({ negociable: true, aceptaPermuta: false })])
    expect(screen.getByText('Negociable')).toBeInTheDocument()
    expect(screen.getByText('No acepta permuta')).toBeInTheDocument()
    unmount()

    renderTabla([vehiculoOficina()])
    expect(screen.queryByText(/Negociable|permuta/)).not.toBeInTheDocument()
  })

  it('la transmisión sale traducida en la línea del vehículo', () => {
    renderTabla([vehiculo({ transmision: 'automatic' })])
    expect(screen.getByText(/Automática/)).toBeInTheDocument()
    expect(screen.queryByText(/automatic/)).not.toBeInTheDocument()
  })
})

describe('TablaVehiculos — comparar', () => {
  it('sin casillaComparar, no hay casilla', () => {
    renderTabla([vehiculo()], { basePath: '/a/sofia-ramos' })
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Comparar' })).not.toBeInTheDocument()
  })

  it('con casillaComparar, la casilla vive dentro de la celda de Vehículo, hermana del enlace', () => {
    renderTabla([vehiculo()], {
      casillaComparar: (id, etiqueta) => (
        <input type="checkbox" aria-label={`Comparar ${etiqueta}`} data-id={id} />
      ),
    })
    const casilla = screen.getByRole('checkbox', { name: 'Comparar Toyota Hilux 2020' })
    const celda = screen.getByRole('rowheader')
    expect(celda).toContainElement(casilla)
    expect(screen.getByRole('link', { name: 'Toyota Hilux 2020' })).not.toContainElement(casilla)
  })

  it('no agrega una columna para la casilla: siguen siendo cuatro', () => {
    renderTabla([vehiculo()], {
      casillaComparar: (id) => <input type="checkbox" aria-label="Comparar" data-id={id} />,
    })
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
  })
})
