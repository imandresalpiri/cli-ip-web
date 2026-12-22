import type { OrdenCatalogo } from './orden'
import { type DatosRemate, estadoRemate } from './estado-remate'

/** Los dos grupos de una página del catálogo ordenada por cierre, en el
 * orden en que se muestran (`design/arquitectura-informacion-catalogo.md`,
 * C.2): las subastas mandan, como en la home. Las cerradas no tienen grupo: no
 * se muestran (`docs/DECISIONES.md`, 2026-12-22). */
export type ClaveGrupoRemate = 'subastas-abiertas' | 'inventario-sin-remate'

/** `todos` es la página sin agrupar (orden por precio, año, km o recientes):
 * un solo grupo con todo, en el orden que eligió la persona. */
export type ClaveGrupo = ClaveGrupoRemate | 'todos'

export type GrupoVehiculos<T> = { clave: ClaveGrupo; vehiculos: T[] }

const TITULOS: Record<ClaveGrupoRemate, string> = {
  'subastas-abiertas': 'Subastas abiertas',
  'inventario-sin-remate': 'Inventario sin remate',
}

/** El título del grupo, o `null` para `todos` (que nunca lleva encabezado). */
export function tituloGrupo(clave: ClaveGrupo): string | null {
  return clave === 'todos' ? null : TITULOS[clave]
}

/**
 * Reparte una página en grupos según `estadoRemate`, conservando el orden en
 * que llegó dentro de cada uno:
 *
 * 1. **Subastas abiertas** — `abierta` por cierre (el orden de la página), y
 *    al final de ese grupo las `sin-fecha`.
 * 2. **Inventario sin remate** — `stock-oficina` y `stock-china`.
 *
 * Un lote `cerrada` no entra en ningún grupo: la consulta ya no lo trae y
 * quien dibuja lo descarta antes (`sinCerradas`); si llegara hasta acá, se
 * omite en vez de mostrarse. Un grupo vacío no aparece. Pura: la hora llega inyectada y no muta la
 * lista. El reparto es por página: la paginación no cambia (12 por página,
 * orden del servidor).
 */
export function agruparPorRemate<T extends DatosRemate>(
  vehiculos: T[],
  ahoraMs: number,
): GrupoVehiculos<T>[] {
  const abiertas: T[] = []
  const sinFecha: T[] = []
  const inventario: T[] = []

  for (const vehiculo of vehiculos) {
    switch (estadoRemate(vehiculo, ahoraMs)) {
      case 'abierta':
        abiertas.push(vehiculo)
        break
      case 'sin-fecha':
        sinFecha.push(vehiculo)
        break
      case 'stock-oficina':
      case 'stock-china':
        inventario.push(vehiculo)
        break
      case 'cerrada':
        break
    }
  }

  const grupos: GrupoVehiculos<T>[] = [
    { clave: 'subastas-abiertas', vehiculos: [...abiertas, ...sinFecha] },
    { clave: 'inventario-sin-remate', vehiculos: inventario },
  ]
  return grupos.filter((grupo) => grupo.vehiculos.length > 0)
}

/**
 * Solo con el orden por cierre (el default) la página se agrupa: con
 * cualquier otro orden —precio, año, km, recientes— el orden lo eligió la
 * persona y un grupo lo rompería, así que la página es un único grupo
 * `todos`, intacta. Cada lote sigue diciendo su estado en su propia fila.
 */
export function agruparSegunOrden<T extends DatosRemate>(
  vehiculos: T[],
  orden: OrdenCatalogo,
  ahoraMs: number,
): GrupoVehiculos<T>[] {
  if (orden !== 'cierre') return [{ clave: 'todos', vehiculos }]
  return agruparPorRemate(vehiculos, ahoraMs)
}
