import type { ContadoresFaceta } from './facetas'
import type { OrdenCatalogo } from './orden'
import type { OrigenVehiculo, Vehiculo } from './tipos'

// `| null` y no solo opcional: los filtros llegan tal cual del estado de
// `nuqs` en la URL, que representa "sin filtro" como `null`, no `undefined`.
// Los arrays son las facetas de selección múltiple del panel nuevo; `anio`,
// `combustible` y `transmision` ya no tienen control en el panel (deuda
// anotada en docs/DECISIONES.md) pero el filtrado sigue vivo para las URLs
// viejas que los usan.
export type FiltrosVehiculo = {
  origen?: OrigenVehiculo[] | null
  marca?: string[] | null
  carroceria?: string[] | null
  dano?: string[] | null
  codigoTitulo?: string[] | null
  enciendeYAnda?: boolean | null
  tieneLlave?: boolean | null
  anio?: number | null
  combustible?: string | null
  transmision?: string | null
  precioMin?: number | null
  precioMax?: number | null
  /** Default `true` (o ausente): un lote sin `precio_usd` nunca se oculta
   * por el rango. Solo `false` lo excluye — ver `docs/DECISIONES.md`,
   * 2026-09-16. Sin efecto si no hay `precioMin` ni `precioMax`. */
  incluirSinPrecio?: boolean | null
  /** Filtra por título, marca o modelo. Pasa por `normalizarBusqueda()`
   * antes de construir la consulta — una cadena vacía o de solo espacios no
   * filtra nada, igual que si no hubiera llegado. */
  q?: string | null
}

export type OpcionesFiltro = {
  marcas: string[]
  anios: number[]
  carrocerias: string[]
  combustibles: string[]
  transmisiones: string[]
  danos: string[]
  codigosTitulo: string[]
}

export type ConteoPorOrigen = {
  porOrigen: Record<OrigenVehiculo, number>
  total: number
}

export type ListaVehiculos = {
  datos: Vehiculo[]
  total: number
}

export type OpcionesListado = {
  /** Sin esto, `listar()` no pagina y trae todo — lo que ya necesitan
   * `sitemap.ts` y la tira de inventario reciente de la home. */
  pagina?: number
  /** Sin esto, ordena como siempre (destacado desc, publicado_en desc): el
   * default de "cierre más próximo" es del catálogo, no del repositorio. */
  orden?: OrdenCatalogo
}

/** Ninguna lectura devuelve una subasta cerrada: la consulta la excluye
 * (`filtroSinCerradas`). La lista cacheada puede traer lo que cerró después
 * de guardarse; quien dibuja lo descarta con `sinCerradas`. */
export interface VehiculoRepositorio {
  listar(filtros?: FiltrosVehiculo, opciones?: OpcionesListado): Promise<ListaVehiculos>
  porSlug(origen: OrigenVehiculo, slug: string): Promise<Vehiculo | null>
  destacados(limite?: number): Promise<Vehiculo[]>
  /** Las opciones de cada faceta del inventario visible. `ahoraMs` es la hora
   * de quien dibuja: la lectura cacheada puede traer lo que cerró después de
   * guardarse, y no cuenta (`docs/DECISIONES.md`, 2026-12-22). */
  opcionesDisponibles(ahoraMs: number): Promise<OpcionesFiltro>
  /** Conteo por opción de cada faceta, con los demás filtros aplicados y sin
   * el de la propia faceta — ver `entities/vehiculo/facetas.ts`. Misma
   * `ahoraMs` que `opcionesDisponibles`. */
  contadoresFaceta(filtros: FiltrosVehiculo | undefined, ahoraMs: number): Promise<ContadoresFaceta>
  /** Los próximos cierres de subasta, ascendente por `finSubastaUtc`. Solo trae
   * vehículos con `finSubastaUtc` no nulo y futuro — en la práctica, solo `usa`. */
  proximosCierres(limite?: number): Promise<Vehiculo[]>
  /** Conteo real por origen y el total, sin traer filas (`count: 'exact', head: true`). */
  conteoPorOrigen(): Promise<ConteoPorOrigen>
}
