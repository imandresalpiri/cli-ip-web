import { within, screen } from '@testing-library/react'
import type { Vehiculo, VehiculoOficina, VehiculoUsa } from '@/entities/vehiculo/tipos'

// Lotes y ayudas de prueba de la tabla del comparador, compartidos por sus tests.

export const AHORA_MS = Date.parse('2026-10-09T12:00:00Z')

// Doble del botón real: dice a qué lote está ligado, para verificar que hay uno
// por columna y en el orden de las columnas.
export function contacto(vehiculo: Vehiculo) {
  return <button type="button">{`Contactar por ${vehiculo.titulo}`}</button>
}

export function vehiculoUsa(campos: Partial<VehiculoUsa> = {}): VehiculoUsa {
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

export function vehiculoOficina(campos: Partial<VehiculoOficina> = {}): VehiculoOficina {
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

export function cabeceras() {
  const tabla = screen.getByRole('table')
  const encabezado = tabla.querySelector('thead')
  if (!encabezado) throw new Error('la tabla no tiene thead')
  return within(encabezado)
}

export function vehiculoChina(campos: Partial<VehiculoOficina> = {}): VehiculoOficina {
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

export function tresLotes() {
  return [
    vehiculoUsa(),
    vehiculoOficina(),
    vehiculoUsa({ id: 'id-3', slug: 'honda-civic-2020', titulo: 'Honda Civic 2020' }),
  ]
}
