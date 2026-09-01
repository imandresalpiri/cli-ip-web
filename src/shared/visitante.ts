export const REGEX_VISITOR_TOKEN = /^[A-Za-z0-9_-]{16,64}$/
const NOMBRE_COOKIE = 'visitante'
const UN_ANIO_EN_SEGUNDOS = 31536000

function leerCookie(nombre: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${nombre}=([^;]*)`))
  const valor = match?.[1]
  return valor ? decodeURIComponent(valor) : null
}

/** Solo se llama desde un Client Component. Nunca en el servidor. */
export function leerOCrearVisitorToken(): string {
  const existente = leerCookie(NOMBRE_COOKIE)
  if (existente && REGEX_VISITOR_TOKEN.test(existente)) return existente

  const nuevo = crypto.randomUUID().replaceAll('-', '')
  document.cookie = `${NOMBRE_COOKIE}=${nuevo}; Max-Age=${UN_ANIO_EN_SEGUNDOS}; Path=/; SameSite=Lax; Secure`
  return nuevo
}
