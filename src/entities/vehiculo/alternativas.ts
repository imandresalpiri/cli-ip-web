import { type DatosRemate, estadoRemate } from './estado-remate'

/** Cuántos vehículos ofrece la página de una ficha que ya no está. */
export const MAX_ALTERNATIVAS = 6

/**
 * Qué ofrecer a quien llega a una ficha que ya no existe: hasta
 * `MAX_ALTERNATIVAS` lotes disponibles, primero las subastas abiertas (en el
 * orden en que llegan, que es el de cierre) y después el stock de oficina y
 * China. Una subasta «sin fecha» sólo entra si falta con qué llenar, al final;
 * una cerrada nunca.
 *
 * Pura: la hora llega inyectada y no muta la lista.
 */
export function elegirAlternativas<T extends DatosRemate>(
  lotes: readonly T[],
  ahoraMs: number,
  limite: number = MAX_ALTERNATIVAS,
): T[] {
  const abiertas: T[] = []
  const stock: T[] = []
  const sinFecha: T[] = []

  for (const lote of lotes) {
    switch (estadoRemate(lote, ahoraMs)) {
      case 'abierta':
        abiertas.push(lote)
        break
      case 'stock-oficina':
      case 'stock-china':
        stock.push(lote)
        break
      case 'sin-fecha':
        sinFecha.push(lote)
        break
      case 'cerrada':
        break
    }
  }

  return [...abiertas, ...stock, ...sinFecha].slice(0, limite)
}
