import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import type { VehiculoUsa } from '@/entities/vehiculo/tipos'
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

describe('TablaVehiculos', () => {
  it('sin casillaComparar, no hay columna de comparar', () => {
    render(<TablaVehiculos vehiculos={[vehiculo()]} estado={ESTADO} basePath="/a/sofia-ramos" />)
    expect(screen.queryByText('Comparar')).not.toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('con casillaComparar, la columna aparece con su celda por fila', () => {
    render(
      <TablaVehiculos
        vehiculos={[vehiculo()]}
        estado={ESTADO}
        basePath="/vehiculos"
        casillaComparar={(id, etiqueta) => (
          <input type="checkbox" aria-label={`Comparar ${etiqueta}`} data-id={id} />
        )}
      />,
    )
    expect(screen.getByText('Comparar')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Comparar Toyota Hilux 2020' })).toBeInTheDocument()
  })
})
