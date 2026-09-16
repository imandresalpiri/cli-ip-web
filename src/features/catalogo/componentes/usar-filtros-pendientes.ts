import type { FormEvent } from 'react'
import { useState } from 'react'
import type { useQueryStates } from 'nuqs'
import {
  filtrosDe,
  pendientesIguales,
  type FiltrosPendientes,
} from '../esquemas/filtros-pendientes'
import type { EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

export type SetFiltrosUrl = ReturnType<typeof useQueryStates<typeof parsersFiltrosCatalogo>>[1]

const CAMPOS_A_LIMPIAR = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
} as const

/** El panel acumula ediciones en `pendiente` y solo las manda a la URL desde
 * `aplicar`. `pendiente` se resincroniza con `aplicado` cada vez que la URL
 * cambió por un camino que no fue "Ver resultados" — un chip, el orden, la
 * paginación, atrás del navegador — vía el patrón oficial de React para
 * "resetear estado cuando algo externo cambió", ajustado durante el render:
 * ningún borrador sobrevive a una URL distinta de la que lo generó. */
export function useFiltrosPendientes(aplicado: EstadoUrlCatalogo, setFiltros: SetFiltrosUrl) {
  const filtrosAplicados = filtrosDe(aplicado)
  const claveAplicada = JSON.stringify(filtrosAplicados)

  const [pendiente, setPendiente] = useState<FiltrosPendientes>(filtrosAplicados)
  const [claveSincronizada, setClaveSincronizada] = useState(claveAplicada)
  if (claveAplicada !== claveSincronizada) {
    setClaveSincronizada(claveAplicada)
    setPendiente(filtrosAplicados)
  }

  function limpiar() {
    setPendiente((anterior) => ({ ...anterior, ...CAMPOS_A_LIMPIAR }))
  }

  function aplicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    // Sin esto, aplicar sin haber cambiado nada navegaría igual y volvería a
    // la página 1 de una selección en la que el visitante ya estaba parado.
    if (pendientesIguales(pendiente, filtrosAplicados)) return
    void setFiltros({ ...pendiente, pagina: null })
  }

  return { pendiente, setPendiente, limpiar, aplicar }
}
