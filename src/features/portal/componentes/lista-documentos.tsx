import type { DocumentoExpediente } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'
import { BadgeEstadoDocumento } from './badge-estado-documento'

function fechaDocumento(documento: DocumentoExpediente): string | null {
  if (documento.recibido) return `Recibido el ${formatearFechaLegal(documento.recibido)}`
  if (documento.emitido) return `Emitido el ${formatearFechaLegal(documento.emitido)}`
  return null
}

/**
 * Constancia, no acción: tipo, nombre, fecha y estado. Ninguna URL ni
 * `storage_path` llega hasta acá (`DocumentoExpediente` no los tiene), y no
 * hay ningún `<a>`/`<button>` — abrir el archivo es la URL firmada de la
 * fase 4c, que no se construye en esta pantalla.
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
              {documento.nombre ? (
                <p className="dato mt-0.5 truncate text-(--tenue)">{documento.nombre}</p>
              ) : null}
              {fechaDocumento(documento) ? (
                <p className="dato mt-0.5 text-(--tenue)">{fechaDocumento(documento)}</p>
              ) : null}
            </div>
            <BadgeEstadoDocumento estado={documento.estado} />
          </li>
        ))}
      </ul>
    </div>
  )
}
