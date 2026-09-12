import type { DocumentoExpediente } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'
import { BadgeEstadoDocumento } from './badge-estado-documento'

function fechaDocumento(documento: DocumentoExpediente): string | null {
  if (documento.recibido) return `Recibido el ${formatearFechaLegal(documento.recibido)}`
  if (documento.emitido) return `Emitido el ${formatearFechaLegal(documento.emitido)}`
  return null
}

/**
 * Constancia y descarga: tipo, fecha, estado y un enlace al archivo. Nunca el
 * `nombre` que eligió quien lo subió (texto libre, a veces el nombre de un
 * proveedor) — `tipo` ya dice qué es. El enlace es un `<a>` normal, no
 * `next/link`: es una descarga de archivo, no una navegación de página. El
 * `storage_path` nunca llega hasta acá ni hasta el navegador —
 * `.claude/rules/portal.md` — la ruta lo resuelve del lado del servidor.
 */
export function ListaDocumentos({ documentos }: { documentos: DocumentoExpediente[] }) {
  if (documentos.length === 0) return null

  return (
    <div>
      <p className="etiqueta">Documentos</p>
      <ul className="mt-3 flex flex-col gap-3">
        {documentos.map((documento) => (
          <li
            key={documento.id}
            className="flex items-start justify-between gap-4 border-t border-(--linea-2) pt-3"
          >
            <div className="min-w-0">
              <p className="font-semibold text-carbon">{documento.tipo}</p>
              {fechaDocumento(documento) ? (
                <p className="dato mt-0.5 text-(--tenue)">{fechaDocumento(documento)}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <BadgeEstadoDocumento estado={documento.estado} />
              <a
                href={`/mi-vehiculo/documentos/${documento.id}`}
                className="etiqueta text-(--tenue) underline"
              >
                Descargar
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
