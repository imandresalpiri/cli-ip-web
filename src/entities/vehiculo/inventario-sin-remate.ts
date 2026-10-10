import type { OrigenVehiculo } from '@/shared/tipos/dominio'

/** Tarjetas que muestra «Inventario de hoy · sin remate» en la home: dos
 * filas de tres a 1280 px. Con más, el enlace al catálogo. */
export const MAX_LOTES_SIN_REMATE = 6

export type InventarioSinRemate<T> = {
  /** Las tarjetas: hasta `MAX_LOTES_SIN_REMATE`, sin el lote que ya ocupa la hoja. */
  lotes: T[]
  /** Todo el inventario sin remate, no solo lo que entra en las tarjetas. */
  total: number
  deChina: number
  enOficina: number
}

/**
 * El inventario sin remate de la home: unidades en oficina y de catálogo
 * China, nunca una subasta. Conserva el orden en que recibe los lotes (el del
 * listado: primero lo destacado, después lo más reciente) y corta en
 * `MAX_LOTES_SIN_REMATE`.
 *
 * `excluirId` es el lote que la hoja de condición ya presenta cuando no hay
 * subastas abiertas: no se repite en una tarjeta justo debajo, pero sí cuenta
 * en los totales. Pura; no muta la lista que recibe.
 */
export function inventarioSinRemate<T extends { id: string; origen: OrigenVehiculo }>(
  lotes: readonly T[],
  excluirId?: string,
): InventarioSinRemate<T> {
  const stock = lotes.filter((lote) => lote.origen !== 'usa')

  return {
    lotes: stock.filter((lote) => lote.id !== excluirId).slice(0, MAX_LOTES_SIN_REMATE),
    total: stock.length,
    deChina: stock.filter((lote) => lote.origen === 'china').length,
    enOficina: stock.filter((lote) => lote.origen === 'oficina').length,
  }
}
