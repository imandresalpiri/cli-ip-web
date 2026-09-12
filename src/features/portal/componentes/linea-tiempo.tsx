import type { HitoLineaTiempo } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'

/**
 * La línea de tiempo tiene huecos a propósito: el CRM oculta algunas fases y
 * lo que llega acá ya es solo lo visible. Por eso nunca se numera ni se dice
 * "paso N de M" ni se dibuja una barra de progreso — el total real es
 * información interna, y sugerir uno sería inventarlo.
 */
export function LineaTiempo({ hitos }: { hitos: HitoLineaTiempo[] }) {
  if (hitos.length === 0) return null

  const masRecientesPrimero = [...hitos].reverse()

  return (
    <div>
      <p className="etiqueta">Línea de tiempo</p>
      <ol className="mt-3 flex list-none flex-col gap-4">
        {masRecientesPrimero.map((hito) => (
          <li key={`${hito.fase}-${hito.fecha}`} className="border-l-2 border-(--linea) pl-4">
            <time dateTime={hito.fecha} className="dato text-(--tenue)">
              {formatearFechaLegal(hito.fecha)}
            </time>
            <p className="font-semibold text-carbon">{hito.fase}</p>
            {hito.descripcion ? <p className="mt-1 text-(--tenue)">{hito.descripcion}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  )
}
