import type { NotaExpediente } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'

/** Solo las notas marcadas visibles llegan hasta acá, y sin autor — ya lo garantiza el tipo. */
export function ListaNotas({ notas }: { notas: NotaExpediente[] }) {
  if (notas.length === 0) return null

  return (
    <div>
      <p className="etiqueta">Seguimiento</p>
      <ul className="mt-3 flex flex-col gap-3">
        {notas.map((nota) => (
          <li key={`${nota.resumen}-${nota.fecha}`} className="border-t border-(--linea-2) pt-3">
            <p className="dato text-(--tenue)">{formatearFechaLegal(nota.fecha)}</p>
            <p className="mt-1 text-carbon">{nota.resumen}</p>
            {nota.detalle ? <p className="mt-1 text-(--tenue)">{nota.detalle}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
