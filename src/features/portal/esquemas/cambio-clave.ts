import { z } from 'zod'

/** El mínimo que exige `web.portal_change_password` (errcode 22023 por debajo). */
export const LARGO_MINIMO_CLAVE = 8

export const EntradaCambioClave = z
  .object({
    actual: z.string().min(1).max(200),
    nueva: z.string().min(LARGO_MINIMO_CLAVE).max(200),
    repetida: z.string().min(1).max(200),
  })
  // El primer ingreso obliga a cambiar la clave porque el asesor la eligió y la
  // dictó por teléfono, así que la sabe una segunda persona. Dejar repetir la
  // misma convierte esa obligación en un trámite vacío.
  .refine((entrada) => entrada.nueva !== entrada.actual, {
    path: ['nueva'],
    error: 'La clave nueva tiene que ser distinta de la actual.',
  })
  .refine((entrada) => entrada.nueva === entrada.repetida, {
    path: ['repetida'],
    error: 'Las dos claves nuevas no coinciden.',
  })
