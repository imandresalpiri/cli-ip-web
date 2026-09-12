import { NextResponse } from 'next/server'
import { ingresar } from '@/features/portal/acciones/ingresar'
import { escribirSesion } from '@/infra/supabase/portal/cookie'
import { portalRepositorio } from '@/infra/supabase/portal/repositorio'
import { redirigirA, vieneDeOtroOrigen } from '../_http'

// Sin `export const runtime = 'nodejs'`, aunque `.claude/rules/portal.md` lo
// pida literalmente: con `cacheComponents: true` ese export es **error de
// build**, igual que `dynamic`, `revalidate` y `fetchCache`. No hace falta —
// en ese modo Next no deja optar por edge en ningún segmento, así que todo
// corre en Node.js por defecto, que es lo que la regla quería asegurar. La
// regla quedó corregida en el mismo commit.
/**
 * El único punto de entrada del acceso de cliente.
 *
 * Vive bajo `/mi-vehiculo` y no bajo `/api` porque la cookie de sesión lleva
 * `Path=/mi-vehiculo`: el navegador nunca la mandaría a `/api/...`, y el
 * handler de cambio de clave —que sí la necesita— tiene que quedar del mismo
 * lado que este.
 *
 * Los cuatro fallos posibles salen por la misma rama y tardan lo mismo; la
 * uniformidad de tiempo la garantiza el piso de `ingresar()`, que envuelve
 * también el camino que ni siquiera llega a la base.
 */
export async function POST(request: Request) {
  if (vieneDeOtroOrigen(request)) return new NextResponse(null, { status: 403 })

  const formulario = await request.formData()
  const resultado = await ingresar(portalRepositorio, {
    codigo: formulario.get('codigo'),
    clave: formulario.get('clave'),
  })

  if (!resultado.ok) return redirigirA(request, '/mi-vehiculo?e=1')

  const respuesta = redirigirA(
    request,
    resultado.sesion.debeCambiarClave ? '/mi-vehiculo/clave' : '/mi-vehiculo',
  )
  escribirSesion(respuesta, resultado.sesion)
  return respuesta
}
