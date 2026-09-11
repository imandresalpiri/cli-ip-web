import type { OrigenVehiculo, Vehiculo } from './tipos'

// `| null` y no solo opcional: los filtros llegan tal cual del estado de
// `nuqs` en la URL, que representa "sin filtro" como `null`, no `undefined`.
export type FiltrosVehiculo = {
  origen?: OrigenVehiculo | null
  marca?: string | null
  anio?: number | null
  carroceria?: string | null
  combustible?: string | null
  transmision?: string | null
  precioMin?: number | null
  precioMax?: number | null
}

export type OpcionesFiltro = {
  marcas: string[]
  anios: number[]
  carrocerias: string[]
  combustibles: string[]
  transmisiones: string[]
}

export type ConteoPorOrigen = {
  porOrigen: Record<OrigenVehiculo, number>
  total: number
}

export interface VehiculoRepositorio {
  listar(filtros?: FiltrosVehiculo): Promise<Vehiculo[]>
  porSlug(origen: OrigenVehiculo, slug: string): Promise<Vehiculo | null>
  destacados(limite?: number): Promise<Vehiculo[]>
  masReciente(): Promise<Vehiculo | null>
  opcionesDisponibles(): Promise<OpcionesFiltro>
  /** Los próximos cierres de subasta, ascendente por `finSubastaUtc`. Solo trae
   * vehículos con `finSubastaUtc` no nulo y futuro — en la práctica, solo `usa`. */
  proximosCierres(limite?: number): Promise<Vehiculo[]>
  /** Conteo real por origen y el total, sin traer filas (`count: 'exact', head: true`). */
  conteoPorOrigen(): Promise<ConteoPorOrigen>
}
