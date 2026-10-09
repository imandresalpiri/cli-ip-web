import type { OrdenCatalogo } from './orden'
import { type DatosRemate, estadoRemate } from './estado-remate'

/** Los tres grupos de una página del catálogo ordenada por cierre, en el
 * orden en que se muestran (`design/arquitectura-informacion-catalogo.md`,
 * C.2): las subastas mandan, como en la home. */
export type ClaveGrupoRemate = 'subastas-abiertas' | 'inventario-sin-remate' | 'subastas-cerradas'

/** `todos` es la página sin agrupar (orden por precio, año, km o recientes):
 * un solo grupo con todo, en el orden que eligió la persona. */
export type ClaveGrupo = ClaveGrupoRemate | 'todos'

export type GrupoVehiculos<T> = { clave: ClaveGrupo; vehiculos: T[] }

const TITULOS: Record<ClaveGrupoRemate, string> = {
  'subastas-abiertas': 'Subastas abiertas',
  'inventario-sin-remate': 'Inventario sin remate',
  'subastas-cerradas': 'Subastas cerradas',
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
 * 3. **Subastas cerradas** — `cerrada`, siempre al final de todo: un lote
 *    vencido nunca encabeza el catálogo, aunque el orden ascendente por
 *    cierre lo ponga primero (decisión 5 del dueño, `docs/DECISIONES.md`).
 *
 * Un grupo vacío no aparece. Pura: la hora llega inyectada y no muta la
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
  const cerradas: T[] = []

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
        cerradas.push(vehiculo)
        break
    }
  }

  const grupos: GrupoVehiculos<T>[] = [
    { clave: 'subastas-abiertas', vehiculos: [...abiertas, ...sinFecha] },
    { clave: 'inventario-sin-remate', vehiculos: inventario },
    { clave: 'subastas-cerradas', vehiculos: cerradas },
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
