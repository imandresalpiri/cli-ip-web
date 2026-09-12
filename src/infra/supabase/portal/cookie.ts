import type { NextResponse } from 'next/server'
import type { SesionPortal } from '@/entities/portal/tipos'
import { VIDA_SESION_SEGUNDOS, firmarSesion, verificarSesion } from './sesion'

/**
 * El nombre que `docs/LEGALES-BRIEF.md` §6.3 había reservado para esta cookie.
 * Es también el que publica `/legales/cookies`: la política dice lo que el
 * código pone, no al revés.
 */
export const NOMBRE_COOKIE_SESION = 'ipv_sesion_cliente'

/**
 * `Path` acotado al portal, que es lo que hace que esta cookie no viaje en
 * ninguna de las doce rutas públicas del sitio. Tiene una consecuencia que hay
 * que respetar al mover archivos: los route handlers del portal viven **bajo**
 * `/mi-vehiculo`, porque el navegador no manda esta cookie a `/api/...`.
 */
export const RUTA_PORTAL = '/mi-vehiculo'

const OPCIONES = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: RUTA_PORTAL,
} as const

/**
 * Un secreto corto es un secreto adivinable, y adivinarlo permite firmar la
 * sesión de cualquier lead. Se falla fuerte y temprano en vez de degradar en
 * silencio, mismo criterio que `shared/config.ts:resolverUrlSitio`.
 */
export function secretoSesion(): string {
  const secreto = process.env['CLIENT_SESSION_SECRET']
  if (!secreto || secreto.length < 32) {
    throw new Error(
      'CLIENT_SESSION_SECRET falta o es demasiado corta (mínimo 32 caracteres). ' +
        'Es la firma de la sesión del acceso de cliente: generala con `openssl rand -hex 32`.',
    )
  }
  return secreto
}

export function escribirSesion(
  respuesta: NextResponse,
  sesion: SesionPortal,
  ahora: Date = new Date(),
): void {
  respuesta.cookies.set(NOMBRE_COOKIE_SESION, firmarSesion(sesion, secretoSesion(), ahora), {
    ...OPCIONES,
    maxAge: VIDA_SESION_SEGUNDOS,
  })
}

export function borrarSesion(respuesta: NextResponse): void {
  respuesta.cookies.set(NOMBRE_COOKIE_SESION, '', { ...OPCIONES, maxAge: 0 })
}

/** `null` si no hay cookie, si la firma no cierra o si venció. */
export function leerSesionDeValor(
  valor: string | undefined,
  ahora: Date = new Date(),
): SesionPortal | null {
  if (!valor) return null
  return verificarSesion(valor, secretoSesion(), ahora)
}
