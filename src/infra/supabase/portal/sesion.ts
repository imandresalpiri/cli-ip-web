import { createHmac, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import type { SesionPortal } from '@/entities/portal/tipos'

/** Dos horas — `.claude/rules/portal.md`. */
export const VIDA_SESION_SEGUNDOS = 2 * 60 * 60

/**
 * Claves de una letra a propósito: la cookie viaja en cada request del portal y
 * el nombre largo no aporta nada que el `verificarSesion` de acá al lado no
 * sepa. `exp` en segundos, como cualquier JWT.
 */
const Carga = z.object({
  lid: z.guid(),
  n: z.string().min(1).max(200),
  c: z.boolean(),
  exp: z.number().int().positive(),
})

function firmar(carga: string, secreto: string): Buffer {
  return createHmac('sha256', secreto).update(carga).digest()
}

/**
 * HMAC-SHA256 sobre la carga en base64url, con `node:crypto` y sin ninguna
 * dependencia nueva. No es cifrado: quien tenga la cookie puede leer su propio
 * nombre, que es justamente el dato que el sitio le está por mostrar. Lo que la
 * firma garantiza es que nadie cambie el `lid` por el de otra persona, que es
 * lo único que `web.portal_snapshot` necesita para servir un expediente ajeno.
 */
export function firmarSesion(sesion: SesionPortal, secreto: string, ahora: Date): string {
  const carga = Buffer.from(
    JSON.stringify({
      lid: sesion.leadId,
      n: sesion.nombre,
      c: sesion.debeCambiarClave,
      exp: Math.floor(ahora.getTime() / 1000) + VIDA_SESION_SEGUNDOS,
    }),
  ).toString('base64url')

  return `${carga}.${firmar(carga, secreto).toString('base64url')}`
}

/** `null` para cualquier cookie que no sea íntegra, vigente y bien formada. */
export function verificarSesion(token: string, secreto: string, ahora: Date): SesionPortal | null {
  const corte = token.indexOf('.')
  if (corte < 1) return null

  const carga = token.slice(0, corte)
  const recibida = Buffer.from(token.slice(corte + 1), 'base64url')
  const esperada = firmar(carga, secreto)
  // `timingSafeEqual` lanza si los largos difieren. Un HMAC-SHA256 mide siempre
  // 32 bytes, así que comparar los largos antes no dice nada del secreto.
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return null

  const leida = Carga.safeParse(interpretar(carga))
  if (!leida.success) return null
  if (leida.data.exp * 1000 <= ahora.getTime()) return null

  return { leadId: leida.data.lid, nombre: leida.data.n, debeCambiarClave: leida.data.c }
}

function interpretar(carga: string): unknown {
  try {
    return JSON.parse(Buffer.from(carga, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}
