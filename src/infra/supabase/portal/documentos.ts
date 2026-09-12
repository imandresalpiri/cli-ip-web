import type { ArchivoDocumento } from '@/entities/portal/tipos'
import { clientePortal } from './cliente'

/**
 * Vida de la URL firmada: el servidor la consume él mismo en el mismo
 * request, nunca llega al navegador — 60 segundos sobra para un `fetch`.
 */
const VIDA_URL_FIRMADA_SEGUNDOS = 60

/**
 * El bucket es siempre este, no viene en `storage_path`. Verificado contra el
 * repo del CRM: `uploadVehicleDocument`
 * (`features/vehiculos/queries/vehicle-documents.client.ts`) sube con
 * `BUCKET = 'vehicle-files'` y guarda
 * `storage_path = \`${vehicleId}/${Date.now()}-${file.name}\`` — sin prefijo
 * de bucket, la clave completa dentro de `vehicle-files`. Si el CRM cambia
 * esa constante, o algún tipo de documento empieza a subirse a `quote-files`,
 * esto se rompe en silencio para ese documento.
 */
const BUCKET_DOCUMENTOS = 'vehicle-files'

/**
 * Firma, lee y devuelve el archivo del bucket privado — nunca el
 * `storage_path` en sí, que muere en esta función. Cualquier fallo (RPC,
 * firma o `fetch`) colapsa al mismo `null` que "no existe":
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

    const { data: firmado, error: errorFirma } = await clientePortal()
      .storage.from(BUCKET_DOCUMENTOS)
      .createSignedUrl(fila.storage_path, VIDA_URL_FIRMADA_SEGUNDOS)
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
