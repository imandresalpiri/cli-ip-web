import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'

export const TOPE_COMPARACION = 3

/** Agrega o saca `id` de la selección de comparar. Al superar el tope, el más
 * antiguo sale para dejar sitio al nuevo (FIFO), nunca se rechaza el nuevo. */
export function alternarComparacion(actuales: string[], id: string): string[] {
  if (actuales.includes(id)) return actuales.filter((actual) => actual !== id)
  const siguiente = [...actuales, id]
  return siguiente.length > TOPE_COMPARACION ? siguiente.slice(1) : siguiente
}

/** El id que identifica un lote dentro de `?comparar=`. Autodescriptivo
 * (`"usa:corolla-2019"`) en vez del UUID solo: permite mostrar una etiqueta
 * legible en la bandeja sin ir a buscar el vehículo, y alcanza para que
 * `/comparar` lo resuelva con el `porSlug(origen, slug)` que ya existe. */
export function construirIdComparacion({ origen, slug }: { origen: string; slug: string }): string {
  return `${origen}:${slug}`
}

/** Etiqueta legible de respaldo para un id de `?comparar=` que no está en la
 * página actual (se seleccionó desde otra página): el slug con guiones como
 * espacios, sin el origen. */
export function formatearIdComparacion(id: string): string {
  const slug = id.split(':')[1] ?? id
  return slug.replaceAll('-', ' ')
}

/** El lado inverso de `construirIdComparacion`, para `/comparar`. `null` para
 * un id sin origen conocido o sin slug — la página lo ignora en silencio en
 * vez de romper la comparación de los que sí resuelven. */
export function descomponerIdComparacion(
  id: string,
): { origen: OrigenVehiculo; slug: string } | null {
  const separador = id.indexOf(':')
  if (separador < 1) return null
  const origen = id.slice(0, separador)
  const slug = id.slice(separador + 1)
  if (!slug || !(ORIGENES_VEHICULO as readonly string[]).includes(origen)) return null
  return { origen: origen as OrigenVehiculo, slug }
}
