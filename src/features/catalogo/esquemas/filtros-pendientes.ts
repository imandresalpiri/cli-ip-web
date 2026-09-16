import type { Dispatch, SetStateAction } from 'react'
import type { EstadoUrlCatalogo } from './filtros'

/** Lo que el panel de filtros edita localmente antes de aplicar — todo
 * `EstadoUrlCatalogo` salvo paginación, orden, comparador y vista, que el
 * panel no toca. */
export type FiltrosPendientes = Omit<EstadoUrlCatalogo, 'pagina' | 'orden' | 'comparar' | 'vista'>
export type SetPendiente = Dispatch<SetStateAction<FiltrosPendientes>>

export function filtrosDe(estado: EstadoUrlCatalogo): FiltrosPendientes {
  const { pagina: _pagina, orden: _orden, comparar: _comparar, vista: _vista, ...filtros } = estado
  return filtros
}

function listasIguales(
  a: readonly string[] | null | undefined,
  b: readonly string[] | null | undefined,
): boolean {
  const conjuntoA = new Set(a ?? [])
  const conjuntoB = new Set(b ?? [])
  return conjuntoA.size === conjuntoB.size && [...conjuntoA].every((valor) => conjuntoB.has(valor))
}

const CAMPOS_ESCALARES = [
  'enciendeYAnda',
  'tieneLlave',
  'anio',
  'combustible',
  'transmision',
  'precioMin',
  'precioMax',
  'incluirSinPrecio',
] as const satisfies readonly (keyof FiltrosPendientes)[]

/** Arrays comparados como conjunto, no en orden — tildar y destildar una
 * opción puede reordenar el array pendiente sin cambiar la selección real. */
export function pendientesIguales(a: FiltrosPendientes, b: FiltrosPendientes): boolean {
  return (
    listasIguales(a.origen, b.origen) &&
    listasIguales(a.marca, b.marca) &&
    listasIguales(a.carroceria, b.carroceria) &&
    listasIguales(a.dano, b.dano) &&
    listasIguales(a.codigoTitulo, b.codigoTitulo) &&
    CAMPOS_ESCALARES.every((campo) => a[campo] === b[campo])
  )
}
