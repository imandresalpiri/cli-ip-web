import { cookies } from 'next/headers'
import type { SesionPortal } from '@/entities/portal/tipos'
import { NOMBRE_COOKIE_SESION, leerSesionDeValor } from './cookie'

/**
 * La sesión del request en curso, para las páginas y los route handlers del
 * portal. Vive aparte de `cookie.ts` porque `src/proxy.ts` no puede importar
 * `next/headers`: ahí la cookie se lee del propio `NextRequest`.
 */
export async function leerSesionActual(): Promise<SesionPortal | null> {
  const tarro = await cookies()
  return leerSesionDeValor(tarro.get(NOMBRE_COOKIE_SESION)?.value)
}
