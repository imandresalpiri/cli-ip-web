import { type NextRequest, NextResponse } from 'next/server'
import type { SesionPortal } from '@/entities/portal/tipos'
import {
  NOMBRE_COOKIE_SESION,
  escribirSesion,
  leerSesionDeValor,
} from '@/infra/supabase/portal/cookie'

/**
 * Corre **solo** en el acceso de cliente. Ninguna de las doce rutas públicas del
 * sitio lo atraviesa, y por eso `CLAUDE.md` sigue siendo cierto en lo que
 * importa: la vitrina es anónima y no tiene una capa de sesión delante.
 */
export const config = { matcher: ['/mi-vehiculo', '/mi-vehiculo/:path*'] }

/**
 * Dos trabajos, los dos atados a cosas que un Server Component no puede hacer en
 * este stack.
 *
 * **1. Renovar la cookie.** En Next 16 una cookie solo se escribe desde un route
 * handler, una Server Action o acá: una página que lee `cookies()` no puede
 * volver a emitirla. Sin esto la sesión vencería a las dos horas exactas aunque
 * la persona estuviera usando el portal.
 *
 * **2. Mandar un 3xx de verdad.** Con `cacheComponents`, una página se sirve con
 * el shell ya comprometido (`x-nextjs-postponed`), así que un `redirect()` desde
 * el componente sale como 200 con la navegación dentro de la carga RSC — o sea,
 * dependiendo del router del cliente. El portal está hecho sin una línea de
 * JavaScript propio, y una redirección que necesita JS para ocurrir no sirve.
 * Acá el redirect pasa antes de renderizar y es un 307 común.
 *
 * Las páginas **conservan igual su propio `redirect()`**: esta capa existe para
 * que la redirección funcione y se vea bien, no para ser la que autoriza. Si
 * alguien toca el `matcher`, el portal sigue cerrado.
 *
 * Solo en GET: los tres handlers del portal son POST y manejan la cookie ellos
 * mismos —uno la crea, otro la reemite, otro la borra—. Renovar también ahí
 * emitiría dos `Set-Cookie` en la misma respuesta y el cierre de sesión
 * dependería de cuál gane.
 *
 * `proxy.ts` corre siempre en el servidor Node (a diferencia de `middleware.ts`,
 * que sin `runtime` cae en edge), así que `node:crypto` está disponible.
 */
export default function proxy(request: NextRequest): NextResponse {
  if (request.method !== 'GET') return NextResponse.next()

  let sesion: SesionPortal | null = null
  try {
    sesion = leerSesionDeValor(request.cookies.get(NOMBRE_COOKIE_SESION)?.value)
  } catch {
    // Una cookie ilegible o un secreto mal configurado no rompen la navegación:
    // la página verifica la sesión por su cuenta y decide qué mostrar.
    return NextResponse.next()
  }

  const destino = pantallaQueCorresponde(request.nextUrl.pathname, sesion)
  const respuesta = destino
    ? NextResponse.redirect(new URL(destino, request.url))
    : NextResponse.next()

  if (sesion) escribirSesion(respuesta, sesion)
  return respuesta
}

/** `null` si la pantalla pedida es la que corresponde. */
function pantallaQueCorresponde(ruta: string, sesion: SesionPortal | null): string | null {
  if (ruta === '/mi-vehiculo') {
    return sesion?.debeCambiarClave ? '/mi-vehiculo/clave' : null
  }
  if (ruta === '/mi-vehiculo/clave') {
    return sesion ? null : '/mi-vehiculo'
  }
  return null
}
