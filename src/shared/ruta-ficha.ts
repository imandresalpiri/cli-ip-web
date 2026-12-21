import type { OrigenVehiculo } from './tipos/dominio'

/** El tipo literal es lo que `<Link>` acepta con `typedRoutes`. */
export type RutaFicha = `/vehiculos/${OrigenVehiculo}/${string}`

/**
 * La ruta de una ficha. Con `asesorHandle` la ficha recuerda que el visitante
 * viene del perfil de esa persona, y su contacto va directo a ella en vez de a
 * la cola (`docs/DECISIONES.md`, 2026-12-21). Sin él, la URL limpia: la
 * canónica de la ficha.
 */
export function rutaFicha(
  origen: OrigenVehiculo,
  slug: string,
  asesorHandle?: string | null,
): RutaFicha {
  const ruta: RutaFicha = `/vehiculos/${origen}/${slug}`
  return asesorHandle ? `${ruta}?asesor=${encodeURIComponent(asesorHandle)}` : ruta
}
