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

function vehiculoChina(campos: Partial<VehiculoOficina> = {}): VehiculoOficina {
  return {
    ...vehiculoUsa(),
    origen: 'china',
    id: 'id-china',
    slug: 'byd-yuan-up',
    titulo: 'BYD Yuan Up',
    ubicacion: null,
    finSubastaUtc: null,
    danoPrincipal: null,
    ...campos,
  } as unknown as VehiculoOficina
}

function rotulosDeSeccion(): string[] {
  const tabla = screen.getByRole('table')
  return [...tabla.querySelectorAll('th[scope="rowgroup"]')].map((th) => th.textContent)
}

function celdaDe(etiqueta: string, columna: number): HTMLElement {
  const fila = screen.getByRole('rowheader', { name: etiqueta }).closest('tr')
  if (!fila) throw new Error(`no hay fila «${etiqueta}»`)
  const celdas = within(fila).getAllByRole('cell')
  const celda = celdas[columna]
  if (!celda) throw new Error(`la fila «${etiqueta}» no tiene la columna ${columna.toString()}`)
  return celda
}

describe('TablaComparacion — secciones', () => {
  it('cuatro secciones, cada una un <tbody> con su rowgroup, en el orden de E.1', () => {
    render(
      <TablaComparacion
        vehiculos={[vehiculoUsa({ danoPrincipal: 'Frontal' }), vehiculoOficina()]}
        ahoraMs={AHORA_MS}
      />,
    )
    expect(rotulosDeSeccion()).toEqual([
      'Precio',
      'Disponibilidad',
      'Vehículo',
      'Condición de subasta',
    ])
    const tabla = screen.getByRole('table')
    expect(tabla.querySelectorAll('tbody')).toHaveLength(4)
    for (const th of tabla.querySelectorAll('th[scope="rowgroup"]')) {
      expect(th).toHaveAttribute('colspan', '3')
    }
  })

  it('sin ningún lote de subasta la sección de condición no existe', () => {
    render(<TablaComparacion vehiculos={[vehiculoChina(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(rotulosDeSeccion()).not.toContain('Condición de subasta')
  })

  it('la tabla tiene caption visible y la región se nombra con él', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(screen.getByRole('table', { name: 'Comparación de 2 vehículos' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Comparación de 2 vehículos' })).toHaveAttribute(
      'tabindex',
      '0',
    )
  })

  it('la esquina superior izquierda es una celda vacía, no un encabezado «Campo»', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(screen.queryByText('Campo')).not.toBeInTheDocument()
    expect(cabeceras().getAllByRole('columnheader')).toHaveLength(2)
  })
})

describe('TablaComparacion — «No aplica» y «Sin dato»', () => {
  it('lote de oficina junto a uno de subasta: daño «No aplica», no un guion', () => {
    render(
      <TablaComparacion
        vehiculos={[vehiculoUsa({ danoPrincipal: 'Frontal' }), vehiculoOficina()]}
        ahoraMs={AHORA_MS}
      />,
    )
    expect(celdaDe('Daño principal', 0)).toHaveTextContent('Frontal')
    expect(celdaDe('Daño principal', 1)).toHaveTextContent('No aplica')
  })

  it('subasta sin el dato dice «Sin dato», distinto de «No aplica»', () => {
    render(
      <TablaComparacion
        vehiculos={[
          vehiculoUsa({ danoPrincipal: 'Frontal' }),
          vehiculoUsa({ id: 'b', slug: 'b', danoPrincipal: null }),
        ]}
        ahoraMs={AHORA_MS}
      />,
    )
    expect(celdaDe('Daño principal', 1)).toHaveTextContent('Sin dato')
    expect(screen.queryByText('No aplica')).not.toBeInTheDocument()
  })
})

describe('TablaComparacion — precio y valores técnicos', () => {
  it('el precio aparece una sola vez, en la sección Precio, y no en la cabecera', () => {
    render(
      <TablaComparacion
        vehiculos={[vehiculoUsa({ precioUsd: 21400 }), vehiculoOficina({ precioUsd: null })]}
        ahoraMs={AHORA_MS}
      />,
    )
    expect(cabeceras().queryByText(/\$us/)).not.toBeInTheDocument()
    expect(cabeceras().queryByText('Consultar precio')).not.toBeInTheDocument()
    expect(screen.getAllByText(/\$us/)).toHaveLength(1)
    expect(screen.getAllByText('Consultar precio')).toHaveLength(1)
    expect(celdaDe('Puesto en Bolivia', 0)).toHaveTextContent(/\$us/)
    expect(celdaDe('Puesto en Bolivia', 1)).toHaveTextContent('Consultar precio')
  })

  it('transmisión y combustible llegan en español, nunca el valor del CRM', () => {
    render(
      <TablaComparacion
        vehiculos={[
          vehiculoUsa({ transmision: 'automatic', combustible: 'gasoline' }),
          vehiculoOficina({ transmision: 'robotizada', combustible: 'plugin_hybrid' }),
        ]}
        ahoraMs={AHORA_MS}
      />,
    )
    expect(celdaDe('Transmisión', 0)).toHaveTextContent('Automática')
    expect(celdaDe('Transmisión', 1)).toHaveTextContent('Robotizada')
    expect(celdaDe('Combustible', 0)).toHaveTextContent('Gasolina')
    expect(celdaDe('Combustible', 1)).toHaveTextContent('Híbrido enchufable')
    for (const crudo of ['automatic', 'robotizada', 'gasoline', 'plugin_hybrid']) {
      expect(screen.queryByText(crudo)).not.toBeInTheDocument()
    }
  })

  it('«Fotos publicadas» ya no es una fila y pasa a la cabecera como enlace a la ficha', () => {
    const conSeis = vehiculoUsa({
      imagenes: ['1', '2', '3', '4', '5', '6'].map((n) => `https://fotos.test/${n}.webp`),
    })
    render(<TablaComparacion vehiculos={[conSeis, vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(screen.queryByRole('rowheader', { name: 'Fotos publicadas' })).not.toBeInTheDocument()
    const enlace = cabeceras().getByRole('link', { name: 'Ver las 6 fotos en la ficha' })
    expect(enlace).toHaveAttribute('href', '/vehiculos/usa/toyota-corolla-2021')
  })

  it('con una sola foto no hay enlace de fotos: el título ya lleva a la ficha', () => {
    render(<TablaComparacion vehiculos={[vehiculoUsa(), vehiculoOficina()]} ahoraMs={AHORA_MS} />)
    expect(cabeceras().queryByRole('link', { name: /fotos en la ficha/ })).not.toBeInTheDocument()
  })
})
