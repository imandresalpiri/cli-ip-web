import { NextResponse } from 'next/server'
import { descargarDocumento } from '@/features/portal/acciones/descargar-documento'
import { portalRepositorio } from '@/infra/supabase/portal/repositorio'
import { leerSesionActual } from '@/infra/supabase/portal/sesion-actual'
import { redirigirA } from '../../_http'

// Sin `export const runtime = 'nodejs'`, `dynamic`, `revalidate` ni
// `fetchCache`: con `cacheComponents: true` son error de build, y no hacen
// falta — `.claude/rules/portal.md` ya lo explica para el resto del portal.

/**
 * Documento inexistente, de otro lead, no visible, de un tipo fuera de la
 * allowlist, sin sesión, con `debeCambiarClave` en true, o cualquier fallo de
 * infraestructura (Storage caído, firma que falla, `fetch` que no responde):
 * todos dan exactamente esta misma redirección — nunca un 404 seco.
 *
 * Antes era un `new NextResponse(null, { status: 404 })`: el cliente hacía
 * clic en «Descargar» y el navegador quedaba en una pantalla en blanco, sin
 * mensaje ni vuelta atrás — justo cuando algo anda mal de verdad es cuando
 * menos hay que dejarlo mirando eso. Ahora vuelve DENTRO del portal, al mismo
 * expediente de donde salió el clic (`ListaDocumentos` linkea siempre desde
 * ahí), con un aviso legible que interpreta `?d=1`
 * (`Expediente`/`AvisoDescargaFallida`).
 *
 * Sigue siendo una única función, igual que antes: un mensaje, código o
 * destino distinto según el motivo real le confirmaría a quien prueba ids
 * ajenos cuál de los casos fue, así que todo fallo —de autorización o de
 * infraestructura— pasa por acá y produce la misma respuesta byte a byte.
 * `entities/portal/repositorio.ts` documenta por qué `obtenerArchivoDocumento`
 * ya colapsa ambas familias a `null` antes de que esto se llame.
 */
function documentoNoDisponible(request: Request): NextResponse {
  return redirigirA(request, '/mi-vehiculo?d=1')
}

type Contexto = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Contexto): Promise<NextResponse> {
  const sesion = await leerSesionActual()
  if (!sesion || sesion.debeCambiarClave) return documentoNoDisponible(request)

  const { id } = await params
  const archivo = await descargarDocumento(portalRepositorio, sesion.leadId, id)
  if (!archivo) return documentoNoDisponible(request)

  return new NextResponse(archivo.cuerpo, {
    headers: {
      'content-type': archivo.contentType,
      'content-disposition': `attachment; filename="${archivo.nombreArchivo}"`,
      'cache-control': 'no-store',
    },
  })
}
