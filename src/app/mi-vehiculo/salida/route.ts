import { NextResponse } from 'next/server'
import { borrarSesion } from '@/infra/supabase/portal/cookie'
import { redirigirA, vieneDeOtroOrigen } from '../_http'

// Sin `export const runtime = 'nodejs'`, aunque `.claude/rules/portal.md` lo
// pida literalmente: con `cacheComponents: true` ese export es **error de
// build**, igual que `dynamic`, `revalidate` y `fetchCache`. No hace falta —
// en ese modo Next no deja optar por edge en ningún segmento, así que todo
// corre en Node.js por defecto, que es lo que la regla quería asegurar. La
// regla quedó corregida en el mismo commit.
export function POST(request: Request) {
  if (vieneDeOtroOrigen(request)) return new NextResponse(null, { status: 403 })

  const respuesta = redirigirA(request, '/mi-vehiculo')
  borrarSesion(respuesta)
  return respuesta
}
