import { NextResponse } from 'next/server'

/**
 * 303 y no 302: convierte el POST del formulario en un GET, así recargar la
 * pantalla siguiente no reenvía la clave.
 */
export function redirigirA(request: Request, destino: string): NextResponse {
  return NextResponse.redirect(new URL(destino, request.url), 303)
}

/**
 * Rechaza un POST que venga declarado desde otro sitio. No es la defensa
 * principal —esa es `SameSite=Lax`, que impide que la cookie de sesión viaje en
 * un POST de otro origen—, es el cinturón encima del tirante.
 *
 * Cuando la cabecera falta no se rechaza: no todos los navegadores la mandan en
 * un envío de formulario del mismo origen, y cortar ahí dejaría afuera a gente
 * real para frenar un CSRF de login que no consigue nada.
 */
export function vieneDeOtroOrigen(request: Request): boolean {
  const origen = request.headers.get('origin')
  if (!origen) return false
  try {
    return new URL(origen).host !== new URL(request.url).host
  } catch {
    return true
  }
}
