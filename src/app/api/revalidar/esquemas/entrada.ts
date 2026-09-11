import { z } from 'zod'

/**
 * Una entrada por lectura cacheada de `infra/repositorios/`. El perfil de
 * caché de cada una vive acá, junto a la etiqueta, para que
 * `revalidateTag(etiqueta, perfil)` nunca llame al perfil equivocado — ver
 * `.claude/rules/superficie-publica.md`.
 */
export const ETIQUETAS = ['catalogo', 'asesores', 'ajustes', 'preguntas', 'guias'] as const
export type Etiqueta = (typeof ETIQUETAS)[number]

export const PERFIL_POR_ETIQUETA: Record<Etiqueta, 'hours' | 'max' | 'days'> = {
  catalogo: 'hours',
  asesores: 'hours',
  ajustes: 'max',
  preguntas: 'days',
  guias: 'days',
}

/**
 * Sin `etiquetas`, el webhook revalida las cinco: es el comportamiento
 * retrocompatible con lo que el CRM manda hoy (ningún cuerpo).
 */
export const Entrada = z.object({
  etiquetas: z.array(z.enum(ETIQUETAS)).optional(),
})
