import type { OrigenVehiculo } from '@/shared/tipos/dominio'

// Copy del sitio para el origen, compartido por la tarjeta, la vista Lista y
// la Tabla (`design/direccion-de-arte.md`, «La tarjeta de lote»).
export const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}

// Cada origen tiene su color. Inline, no clase de Tailwind: `.etiqueta` fija
// su `color` fuera de cualquier `@layer` y le gana a cualquier utilidad que
// no lleve `!` (`docs/DECISIONES.md`, 2026-09-10) — un `style` siempre gana,
// sin pelearse con capas. `usa` es el default de `.etiqueta`, no necesita
// entrada acá.
export const COLOR_ORIGEN: Partial<Record<OrigenVehiculo, string>> = {
  china: 'var(--color-violeta)',
  oficina: 'var(--color-ok)',
}

/** El dato propio del origen que reemplaza a los badges de condición de
 * `usa` (`enciendeYAnda`/`tieneLlave`) donde estos son estructuralmente
 * `null` — China y oficina no muestran un guion ahí, muestran lo que sí
 * tienen: «0 km» cuando `condicion === 'new'` para China, «Disponible»
 * siempre para oficina (`status = 'available'` ya lo garantiza la vista).
 *
 * Oficina dice además dónde está — «Disponible · Santa Cruz» — cuando hay
 * `ubicacion`: es la respuesta a la objeción de fraude de
 * `docs/CONVERSION.md` («vehículos en oficina que se pueden ir a ver hoy»,
 * `design/arquitectura-informacion-catalogo.md`, C.1). La `ubicacion` de
 * `usa` es el patio de la subasta y NO entra acá: va en Lista y ficha. */
export function ChipEstadoOrigen({
  origen,
  condicion,
  ubicacion = null,
}: {
  origen: OrigenVehiculo
  condicion: string | null
  ubicacion?: string | null
}) {
  if (origen === 'oficina') {
    const ciudad = ubicacion?.trim()
    return (
      <span
        className="etiqueta inline-block max-w-full truncate align-middle rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#E7F3ED', color: 'var(--color-ok)' }}
      >
        {ciudad ? `Disponible · ${ciudad}` : 'Disponible'}
      </span>
    )
  }

  if (origen === 'china' && condicion === 'new') {
    return (
      <span
        className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#F1ECFB', color: 'var(--color-violeta)' }}
      >
        0 km
      </span>
    )
  }

  return null
}
