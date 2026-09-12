import { z } from 'zod'

/**
 * El mismo CHECK que `public.lead_portal_access.access_code`, copiado literal:
 * alfabeto de 32 símbolos sin `I`, `O`, `0` ni `1` para poder dictarlo por
 * teléfono sin ambigüedad (`docs/PENDIENTES-CRM.md`, punto 4).
 *
 * Que el formato se valide acá y no en la base es lo que hace que un código mal
 * formado ni siquiera salga a la red — y por eso mismo el piso de tiempo de
 * `acciones/ingresar.ts` tiene que cubrir también ese camino.
 */
export const REGEX_CODIGO_PORTAL = /^IPV-[2-9A-HJ-NP-Z]{5}$/

export const EntradaIngreso = z.object({
  codigo: z.string().trim().toUpperCase().regex(REGEX_CODIGO_PORTAL),
  clave: z.string().min(1).max(200),
})
