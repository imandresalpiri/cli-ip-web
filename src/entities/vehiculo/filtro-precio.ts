import type { FiltrosVehiculo } from './repositorio'

/**
 * Desde la migración de precio público (`docs/DECISIONES.md`), `precio_usd`
 * es el piso del rango y `precio_hasta_usd` el techo (NULL sin rango: el
 * propio `precio_usd` hace de techo, mismo comportamiento que antes de la
 * migración). Filtrar por precio pasa a ser SOLAPAMIENTO de intervalos, no
 * comparar contra un solo número: el rango del vehículo cruza el rango
 * pedido si su piso no supera el tope pedido y su techo no queda por debajo
 * del mínimo pedido. Devuelve condiciones en sintaxis de filtro PostgREST
 * (`infra/repositorios/vehiculos.ts#aplicarRangoPrecio` las junta en un
 * `and(...)`), pero es una función pura: no depende de Supabase.
 */
export function condicionesSolapamientoPrecio(filtros: FiltrosVehiculo): string[] {
  const condiciones: string[] = []
  if (filtros.precioMax != null) {
    condiciones.push(`precio_usd.lte.${filtros.precioMax}`)
  }
  if (filtros.precioMin != null) {
    condiciones.push(
      `or(precio_hasta_usd.gte.${filtros.precioMin},and(precio_hasta_usd.is.null,precio_usd.gte.${filtros.precioMin}))`,
    )
  }
  return condiciones
}
