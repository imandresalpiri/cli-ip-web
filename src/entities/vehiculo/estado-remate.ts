import type { EstadoRemate, OrigenVehiculo } from '@/shared/tipos/dominio'

/** Los cinco estados en que puede estar un lote del catálogo
 * (`design/arquitectura-informacion-catalogo.md`, C.1 y C.2; el tipo está en
 * `shared/tipos/dominio.ts`). Una sola fuente de verdad: las tres vistas, el
 * comparador y los grupos leen este valor en vez de recalcular por origen en
 * cada componente.
 *
 * - `abierta`: subasta de EE. UU. con cierre en el futuro.
 * - `sin-fecha`: subasta de EE. UU. sin `finSubastaUtc` (o con una fecha
 *   ilegible: sin dato, no «cerrada»).
 * - `cerrada`: subasta de EE. UU. cuyo cierre ya pasó o es este instante.
 * - `stock-oficina` / `stock-china`: inventario sin remate; el origen decide,
 *   aunque llegue una fecha de cierre. */
export { ESTADOS_REMATE, type EstadoRemate } from '@/shared/tipos/dominio'

export type DatosRemate = {
  origen: OrigenVehiculo
  finSubastaUtc: string | null
}

/**
 * El estado de remate de un lote. Pura: la hora actual llega inyectada
 * (`ahoraMs`), nunca se lee acá — así se prueba sin reloj y es segura detrás
 * de `'use cache'` o del shell prerenderizado de `cacheComponents`.
 *
 * El borde es el mismo que el de `calcularBadgeCierre`: un lote está
 * `abierta` solo mientras `finSubastaUtc > ahoraMs`; en el instante exacto
 * del cierre ya es `cerrada`.
 */
export function estadoRemate(vehiculo: DatosRemate, ahoraMs: number): EstadoRemate {
  if (vehiculo.origen === 'oficina') return 'stock-oficina'
  if (vehiculo.origen === 'china') return 'stock-china'

  if (vehiculo.finSubastaUtc == null) return 'sin-fecha'
  const cierreMs = new Date(vehiculo.finSubastaUtc).getTime()
  if (Number.isNaN(cierreMs)) return 'sin-fecha'

  return cierreMs > ahoraMs ? 'abierta' : 'cerrada'
}
