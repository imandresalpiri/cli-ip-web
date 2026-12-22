import { finDeHoyEnLaPaz } from '@/shared/fecha'
import { type DatosRemate, estadoRemate } from './estado-remate'

/** Cuántos cierres viajan al reloj de la franja: si el primero vence con la
 * página cacheada, el reloj pasa al siguiente sin volver al servidor. */
export const MAX_PROXIMOS_CIERRES = 3

export type DatosPortada = DatosRemate & {
  destacado: boolean
  publicadoEn: string
}

export type ConteoSubastas = {
  /** Subastas `abierta` en este instante. */
  abiertas: number
  /** De esas, las que cierran antes de que termine el día en La Paz. */
  cierranHoy: number
}

export type PortadaRemate<T> = {
  /** Todas las subastas abiertas, por cierre ascendente. */
  abiertas: T[]
  /** La que cierra primero: el lote del hero, de la franja y de la primera
   * fila del tablero. `null` sin subastas abiertas. */
  destacado: T | null
  /** Hasta `MAX_PROXIMOS_CIERRES`, empezando por `destacado`. */
  proximosCierres: T[]
  conteo: ConteoSubastas
  /** El lote en stock a destacar; `null` solo si no hay stock publicado. Ocupa
   * el lugar del destacado cuando no hay ninguna subasta abierta, y la franja
   * lo lleva siempre de respaldo: si los cierres vencen con la página
   * cacheada, es lo que queda a la vista. */
  enStock: T | null
  /** Todo el inventario sin remate (oficina y catálogo China), en el orden en
   * que llegó: el del listado, primero lo `destacado` y después lo más
   * reciente. Es lo que alimenta la sección «Inventario de hoy». */
  stock: T[]
  /** El lote publicado más reciente que no cerró: el respaldo del hero cuando
   * no hay subasta abierta ni stock (queda una subasta «sin fecha»). `null`
   * sin lotes. Nunca es una subasta cerrada. */
  masReciente: T | null
}

function cierreMs(lote: DatosRemate): number {
  // Solo se llama con lotes `abierta`, que ya tienen una fecha legible.
  return new Date(lote.finSubastaUtc ?? '').getTime()
}

/** Oficina antes que China: la franja dice «Listo para entregar» y la hoja
 * «En oficina · ciudad», y eso solo es cierto de una unidad en oficina. Dentro
 * de cada origen, primero lo que el CRM marcó `destacado`, después lo más
 * reciente. */
function compararStock(a: DatosPortada, b: DatosPortada): number {
  if (a.origen !== b.origen) return a.origen === 'oficina' ? -1 : 1
  if (a.destacado !== b.destacado) return a.destacado ? -1 : 1
  return b.publicadoEn.localeCompare(a.publicadoEn)
}

/**
 * Lo que necesita la primera mitad de la home a partir de los lotes
 * publicados: el lote destacado, los próximos cierres, el conteo del hero y
 * el lote en stock que lo reemplaza cuando no hay subastas abiertas.
 *
 * Pura: la hora llega inyectada (`ahoraMs`), así se prueba sin reloj y se
 * puede llamar detrás de `'use cache'`. «Abierta» es lo que dice
 * `estadoRemate` (un cierre en este mismo instante ya es `cerrada`); «cierra
 * hoy» se corta en el fin del día de La Paz (`finDeHoyEnLaPaz`, UTC−4), no en
 * el de UTC. No muta la lista que recibe.
 */
export function elegirPortada<T extends DatosPortada>(
  lotes: readonly T[],
  ahoraMs: number,
): PortadaRemate<T> {
  const abiertas = lotes
    .filter((lote) => estadoRemate(lote, ahoraMs) === 'abierta')
    .sort((a, b) => cierreMs(a) - cierreMs(b))

  const finDeHoyMs = finDeHoyEnLaPaz(new Date(ahoraMs)).getTime()
  const cierranHoy = abiertas.filter((lote) => cierreMs(lote) <= finDeHoyMs).length

  const stock = lotes.filter((lote) => lote.origen === 'oficina' || lote.origen === 'china')
  const enStock = [...stock].sort(compararStock)[0] ?? null

  const masReciente =
    lotes
      .filter((lote) => estadoRemate(lote, ahoraMs) !== 'cerrada')
      .sort((a, b) => b.publicadoEn.localeCompare(a.publicadoEn))[0] ?? null

  return {
    abiertas,
    destacado: abiertas[0] ?? null,
    proximosCierres: abiertas.slice(0, MAX_PROXIMOS_CIERRES),
    conteo: { abiertas: abiertas.length, cierranHoy },
    enStock,
    stock,
    masReciente,
  }
}
