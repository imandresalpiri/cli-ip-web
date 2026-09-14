import type { APIRequestContext } from '@playwright/test'
import { NOMBRE_COOKIE_SESION } from '../src/infra/supabase/portal/cookie'

// Primer helper compartido de e2e/: hasta ahora el patrón del repo era una
// función suelta al final de cada spec (ver recorrido-asesor.spec.ts), pero
// esto lo reusan portal-ingreso-fallido.spec.ts (para resetear intentos
// fallidos) y portal-cookie-manipulada.spec.ts (para partir de una cookie de
// sesión válida y manipularla) — dos archivos distintos, no un solo caso.

/**
 * Hace el POST real a /mi-vehiculo/acceso y devuelve el valor de la cookie de
 * sesión que puso el servidor. `null` si el login falló — este helper no
 * distingue por qué; los cuatro caminos de fallo son indistinguibles a
 * propósito (.claude/rules/portal.md).
 */
export async function iniciarSesionPortal(
  request: APIRequestContext,
  codigo: string,
  clave: string,
): Promise<string | null> {
  const respuesta = await request.post('/mi-vehiculo/acceso', {
    form: { codigo, clave },
    maxRedirects: 0,
  })

  const setCookie = respuesta
    .headersArray()
    .find((cabecera) => cabecera.name.toLowerCase() === 'set-cookie')?.value
  if (!setCookie) return null

  return new RegExp(`${NOMBRE_COOKIE_SESION}=([^;]+)`).exec(setCookie)?.[1] ?? null
}
