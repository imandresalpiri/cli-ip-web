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
 * `BUCKET = 'vehicle-files'` y guarda `storage_path` como
 * `${vehicleId}/${Date.now()}-${file.name}` — sin prefijo de bucket, la clave
 * completa dentro de `vehicle-files`. Si el CRM cambia esa constante, o algún
 * tipo de documento empieza a subirse a `quote-files`, esto se rompe **en
 * silencio** para ese documento: el único rastro es el `console.error` de un
 * fallo de firma, más abajo.
 */
const BUCKET_DOCUMENTOS = 'vehicle-files'

/**
 * Firma, lee y devuelve el archivo del bucket privado — nunca el
 * `storage_path` en sí, que muere en esta función.
 *
 * Dos familias de fallo, tratadas distinto puertas adentro aunque el HTTP de
 * salida sea el mismo 404 en las dos (`entities/portal/repositorio.ts`
 * documenta por qué el llamador no puede distinguirlas: un 500 acá volvería
 * a ser oráculo de qué ids existen):
 * - **Resultado de autorización** (documento inexistente, de otro lead, no
 *   visible, tipo fuera de la allowlist): `web.portal_document_path` ya los
 *   colapsa a cero filas sin `error`. Silencioso a propósito, no se loguea.
 * - **Fallo de infraestructura** (el RPC devuelve `error`, la firma falla, el
 *   `fetch` no responde `ok` o llega sin cuerpo): sí dejan rastro en
 *   `console.error` — quien opera el sitio necesita poder distinguir "nadie
 *   puede bajar este documento" de "el storage está roto".
 */
export async function obtenerArchivoDocumento(
  leadId: string,
  documentoId: string,
): Promise<ArchivoDocumento | null> {
  const { data, error } = await clientePortal().schema('web').rpc('portal_document_path', {
    p_lead_id: leadId,
    p_document_id: documentoId,
  })
  if (error) {
    console.error('portal: portal_document_path falló', { documentoId, error })
    return null
  }

  // Sin error, `data` está garantizado por la unión discriminada del RPC.
  const fila = data[0]
  if (!fila) return null

  try {
    const { data: firmado, error: errorFirma } = await clientePortal()
      .storage.from(BUCKET_DOCUMENTOS)
      .createSignedUrl(fila.storage_path, VIDA_URL_FIRMADA_SEGUNDOS)
    if (errorFirma) {
      console.error('portal: fallo al firmar un documento', { documentoId, error: errorFirma })
      return null
    }

    const respuesta = await fetch(firmado.signedUrl)
    if (!respuesta.ok || !respuesta.body) {
      console.error('portal: fallo al leer un documento firmado', {
        documentoId,
        status: respuesta.status,
      })
      return null
    }

    return {
      tipo: fila.tipo,
      contentType: respuesta.headers.get('content-type') ?? 'application/octet-stream',
      cuerpo: respuesta.body,
    }
  } catch (excepcion) {
    console.error('portal: excepción al servir un documento', { documentoId, excepcion })
    return null
  }
}
