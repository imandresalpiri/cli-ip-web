import { NextResponse } from 'next/server'
import { descargarDocumento } from '@/features/portal/acciones/descargar-documento'
import { portalRepositorio } from '@/infra/supabase/portal/repositorio'
import { leerSesionActual } from '@/infra/supabase/portal/sesion-actual'

// Sin `export const runtime = 'nodejs'`, `dynamic`, `revalidate` ni
// `fetchCache`: con `cacheComponents: true` son error de build, y no hacen
// falta — `.claude/rules/portal.md` ya lo explica para el resto del portal.

/**
 * Documento inexistente, de otro lead, no visible, de un tipo fuera de la
 * allowlist, sin sesión o con `debeCambiarClave` en true: los seis dan
 * exactamente esta misma respuesta. Un 404 distinto o un 401 le confirmaría a
 * quien prueba ids ajenos cuál de los casos fue.
 */
function respuestaNoEncontrada(): NextResponse {
  return new NextResponse(null, { status: 404 })
}

type Contexto = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Contexto): Promise<NextResponse> {
  const sesion = await leerSesionActual()
  if (!sesion || sesion.debeCambiarClave) return respuestaNoEncontrada()

  const { id } = await params
  const archivo = await descargarDocumento(portalRepositorio, sesion.leadId, id)
  if (!archivo) return respuestaNoEncontrada()

  return new NextResponse(archivo.cuerpo, {
    headers: {
      'content-type': archivo.contentType,
      'content-disposition': `attachment; filename="${archivo.nombreArchivo}"`,
      'cache-control': 'no-store',
    },
  })
}
