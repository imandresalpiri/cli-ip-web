import { nombreArchivoDescarga } from '@/entities/portal/archivo-descarga'
import type { PortalRepositorio } from '@/entities/portal/repositorio'
import { EntradaDescargaDocumento } from '../esquemas/descarga-documento'

export type ArchivoParaDescargar = {
  contentType: string
  cuerpo: ReadableStream<Uint8Array>
  nombreArchivo: string
}

/**
 * `null` ante un id mal formado, un documento que no le pertenece a `leadId`,
 * o cualquier fallo de storage — el mismo 404 seco en los tres casos, nunca
 * un 400 para el formato inválido. `entities/portal/repositorio.ts` ya
 * documenta por qué `obtenerArchivoDocumento` colapsa así.
 */
export async function descargarDocumento(
  repositorio: PortalRepositorio,
  leadId: string,
  documentoIdCrudo: unknown,
): Promise<ArchivoParaDescargar | null> {
  const leido = EntradaDescargaDocumento.safeParse({ documentoId: documentoIdCrudo })
  if (!leido.success) return null

  const archivo = await repositorio.obtenerArchivoDocumento(leadId, leido.data.documentoId)
  if (!archivo) return null

  return {
    contentType: archivo.contentType,
    cuerpo: archivo.cuerpo,
    nombreArchivo: nombreArchivoDescarga(archivo.tipo, new Date(), archivo.contentType),
  }
}
