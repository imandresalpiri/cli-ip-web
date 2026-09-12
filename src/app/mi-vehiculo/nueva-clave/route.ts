import { NextResponse } from 'next/server'
import { cambiarClave } from '@/features/portal/acciones/cambiar-clave'
import { escribirSesion } from '@/infra/supabase/portal/cookie'
import { portalRepositorio } from '@/infra/supabase/portal/repositorio'
import { leerSesionActual } from '@/infra/supabase/portal/sesion-actual'
import { redirigirA, vieneDeOtroOrigen } from '../_http'

// Sin `export const runtime = 'nodejs'`, aunque `.claude/rules/portal.md` lo
// pida literalmente: con `cacheComponents: true` ese export es **error de
// build**, igual que `dynamic`, `revalidate` y `fetchCache`. No hace falta —
// en ese modo Next no deja optar por edge en ningún segmento, así que todo
// corre en Node.js por defecto, que es lo que la regla quería asegurar. La
// regla quedó corregida en el mismo commit.
/**
 * El `leadId` sale **solo** del contenido verificado de la cookie. No hay campo
 * oculto ni parámetro de URL que lo pueda torcer: sin cookie válida, esto
 * redirige y no toca la base.
 */
export async function POST(request: Request) {
  if (vieneDeOtroOrigen(request)) return new NextResponse(null, { status: 403 })

  const sesion = await leerSesionActual()
  if (!sesion) return redirigirA(request, '/mi-vehiculo')

  const formulario = await request.formData()
  const resultado = await cambiarClave(portalRepositorio, sesion.leadId, {
    actual: formulario.get('actual'),
    nueva: formulario.get('nueva'),
    repetida: formulario.get('repetida'),
  })

  if (!resultado.ok) return redirigirA(request, `/mi-vehiculo/clave?e=${resultado.motivo}`)

  // La cookie se reemite con `debeCambiarClave` en false: si no, la pantalla de
  // cambio seguiría siendo la única disponible hasta que venza la sesión.
  const respuesta = redirigirA(request, '/mi-vehiculo')
  escribirSesion(respuesta, { ...sesion, debeCambiarClave: false })
  return respuesta
}
