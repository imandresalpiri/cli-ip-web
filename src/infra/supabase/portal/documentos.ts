import type { ArchivoDocumento } from '@/entities/portal/tipos'
import { clientePortal } from './cliente'

/**
 * Vida de la URL firmada: el servidor la consume él mismo en el mismo
 * request, nunca llega al navegador — 60 segundos sobra para un `fetch`.
 */
const VIDA_URL_FIRMADA_SEGUNDOS = 60

/**
 * El único lugar del repositorio que ve un `storage_path` crudo. Lo parte en
 * el primer `/` porque así lo devuelve `web.portal_document_path`:
 * `"<bucket>/<resto-de-la-ruta>"` (`vehicle-files`/`quote-files`).
 */
function separarBucket(storagePath: string): { bucket: string; clave: string } | null {
  const corte = storagePath.indexOf('/')
  if (corte < 1) return null
  return { bucket: storagePath.slice(0, corte), clave: storagePath.slice(corte + 1) }
}

/**
 * Firma, lee y devuelve el archivo del bucket privado — nunca el
 * `storage_path` en sí, que muere en esta función. Cualquier fallo (RPC,
 * bucket sin `/`, firma o `fetch`) colapsa al mismo `null` que "no existe":
 * `entities/portal/repositorio.ts` documenta por qué no se distingue.
 */
export async function obtenerArchivoDocumento(
  leadId: string,
  documentoId: string,
): Promise<ArchivoDocumento | null> {
  try {
    const { data, error } = await clientePortal().rpc('portal_document_path', {
      p_lead_id: leadId,
      p_document_id: documentoId,
    })

    const fila = data?.[0]
    if (error || !fila) return null

    const separado = separarBucket(fila.storage_path)
    if (!separado) return null

    const { data: firmado, error: errorFirma } = await clientePortal()
      .storage.from(separado.bucket)
      .createSignedUrl(separado.clave, VIDA_URL_FIRMADA_SEGUNDOS)
    // Unión discriminada: sin error, `firmado` está garantizado — TypeScript
    // ya lo correlaciona, un `!firmado` acá es chequeo muerto para ESLint.
    if (errorFirma) return null

    const respuesta = await fetch(firmado.signedUrl)
    if (!respuesta.ok || !respuesta.body) return null

    return {
      tipo: fila.tipo,
      contentType: respuesta.headers.get('content-type') ?? 'application/octet-stream',
      cuerpo: respuesta.body,
    }
  } catch {
    return null
  }
}
