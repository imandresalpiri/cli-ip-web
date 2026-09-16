import { coincideBusqueda } from './busqueda'
import type { OrigenVehiculo } from './tipos'

/** Proyección mínima de columnas de faceta para todo el inventario visible —
 * la única forma que necesita `calcularContadoresFaceta`, no la fila entera.
 * `titulo` y `modelo` existen acá solo para que el buscador de texto pueda
 * filtrar el conteo — ninguno de los dos es una faceta con casillas propias. */
export type FilaFaceta = {
  origen: OrigenVehiculo
  titulo: string | null
  marca: string | null
  modelo: string | null
  carroceria: string | null
  danoPrincipal: string | null
  codigoTitulo: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
}

/** Subconjunto de `FiltrosVehiculo` que de verdad participa del conteo por
 * faceta — separado para que este archivo no dependa de `repositorio.ts`
 * (que a su vez importa `ContadoresFaceta` de acá). `q` no es una faceta con
 * opciones propias: participa del conteo de todas las demás, nunca es el
 * `excluir` de ninguna (docs/DECISIONES.md, 2026-09-16). */
export type FiltrosFaceta = {
  origen?: OrigenVehiculo[] | null
  marca?: string[] | null
  carroceria?: string[] | null
  dano?: string[] | null
  codigoTitulo?: string[] | null
  enciendeYAnda?: boolean | null
  tieneLlave?: boolean | null
  q?: string | null
}

export type ContadoresFaceta = {
  origen: Partial<Record<OrigenVehiculo, number>>
  marca: Record<string, number>
  carroceria: Record<string, number>
  dano: Record<string, number>
  codigoTitulo: Record<string, number>
  enciendeYAnda: number
  tieneLlave: number
}

type ClaveFaceta = keyof FiltrosFaceta

function coincideLista(filtro: string[] | null | undefined, valor: string | null): boolean {
  return !filtro?.length || filtro.includes(valor ?? '')
}

function coincideOrigen(
  filtro: OrigenVehiculo[] | null | undefined,
  valor: OrigenVehiculo,
): boolean {
  return !filtro?.length || filtro.includes(valor)
}

function coincideBooleano(filtro: boolean | null | undefined, valor: boolean | null): boolean {
  return !filtro || Boolean(valor)
}

/** El contador de cada faceta se calcula con los demás filtros aplicados y
 * SIN el de esa propia faceta — si no, marcar una opción más deja a todas
 * las otras (y a veces a la propia) en cero, que es justo lo que confunde a
 * quien filtra: cada casilla más nunca debería hacer desaparecer al resto. */
export function calcularContadoresFaceta(
  filas: FilaFaceta[],
  filtros: FiltrosFaceta,
): ContadoresFaceta {
  function coincide(fila: FilaFaceta, excluir: ClaveFaceta): boolean {
    // Un chequeo por faceta, evaluado contra los demás filtros activos — el
    // de `excluir` (la faceta que se está contando) siempre "cumple".
    const chequeos: { clave: ClaveFaceta; cumple: boolean }[] = [
      { clave: 'origen', cumple: coincideOrigen(filtros.origen, fila.origen) },
      { clave: 'marca', cumple: coincideLista(filtros.marca, fila.marca) },
      { clave: 'carroceria', cumple: coincideLista(filtros.carroceria, fila.carroceria) },
      { clave: 'dano', cumple: coincideLista(filtros.dano, fila.danoPrincipal) },
      { clave: 'codigoTitulo', cumple: coincideLista(filtros.codigoTitulo, fila.codigoTitulo) },
      {
        clave: 'enciendeYAnda',
        cumple: coincideBooleano(filtros.enciendeYAnda, fila.enciendeYAnda),
      },
      { clave: 'tieneLlave', cumple: coincideBooleano(filtros.tieneLlave, fila.tieneLlave) },
    ]
    return (
      coincideBusqueda(filtros.q, fila) &&
      chequeos.every(({ clave, cumple }) => clave === excluir || cumple)
    )
  }

  function contarPorValor(
    campo: 'origen' | 'marca' | 'carroceria' | 'danoPrincipal' | 'codigoTitulo',
    excluir: ClaveFaceta,
  ): Record<string, number> {
    const conteo: Record<string, number> = {}
    for (const fila of filas) {
      const valor = fila[campo]
      if (valor == null || !coincide(fila, excluir)) continue
      conteo[valor] = (conteo[valor] ?? 0) + 1
    }
    return conteo
  }

  return {
    origen: contarPorValor('origen', 'origen') as Partial<Record<OrigenVehiculo, number>>,
    marca: contarPorValor('marca', 'marca'),
    carroceria: contarPorValor('carroceria', 'carroceria'),
    dano: contarPorValor('danoPrincipal', 'dano'),
    codigoTitulo: contarPorValor('codigoTitulo', 'codigoTitulo'),
    enciendeYAnda: filas.filter((fila) => fila.enciendeYAnda && coincide(fila, 'enciendeYAnda'))
      .length,
    tieneLlave: filas.filter((fila) => fila.tieneLlave && coincide(fila, 'tieneLlave')).length,
  }
}
