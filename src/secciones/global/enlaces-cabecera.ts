import type { OrigenVehiculo } from '@/shared/tipos/dominio'

/** Fuente única de los enlaces de la cabecera: los usan `nav-principal.tsx`
 * (banda principal, desde `md:`), `cabecera.tsx` (tira de utilidades) y
 * `menu-movil.tsx` (drawer, bajo `md:`) — mismo texto y mismo destino en
 * cualquiera de los dos chromes. */

export const ENLACES_PRINCIPAL = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/vehiculos', etiqueta: 'Vehículos' },
  { href: '/asesores', etiqueta: 'Asesores' },
] as const

export const ORIGENES_CABECERA: { origen: OrigenVehiculo; etiqueta: string }[] = [
  { origen: 'usa', etiqueta: 'Subasta EE. UU.' },
  { origen: 'china', etiqueta: 'Catálogo China' },
  { origen: 'oficina', etiqueta: 'Oficina' },
]

export const ENLACES_UTILIDAD = [
  { href: '/como-funciona', etiqueta: 'Cómo funciona' },
  { href: '/guias', etiqueta: 'Guías' },
  { href: '/preguntas', etiqueta: 'Preguntas' },
] as const
