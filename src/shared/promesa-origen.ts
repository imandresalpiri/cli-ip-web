import type { OrigenVehiculo } from '@/shared/tipos/dominio'

// Copy fijo del sitio, no dato del CRM: ninguna de las tres tablas base
// expone una columna de garantía, plazo de llegada o revisión
// (`docs/DECISIONES.md`, 2026-09-16). `usa` y `oficina` quedan en `null`
// hasta que el dueño confirme ese texto — sumarlo después es editar la
// cadena de acá, nada más.
const PROMESA_ORIGEN: Record<OrigenVehiculo, string | null> = {
  usa: null,
  china: 'Unidad 0 km a pedido, directo de fábrica',
  oficina: null,
}

export function promesaOrigen(origen: OrigenVehiculo): string | null {
  return PROMESA_ORIGEN[origen]
}
