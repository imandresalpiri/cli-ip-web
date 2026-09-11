import type { OrigenVehiculo } from '@/shared/tipos/dominio'

// Mismo texto que `secciones/global/cabecera.tsx` — se repite acá (no se
// mueve a `shared/`) porque es copy de esta carpeta, no un contrato de
// dominio: los tres bloques de home que muestran el origen (hero, lotes
// destacados, tres orígenes) lo comparten.
export const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}
