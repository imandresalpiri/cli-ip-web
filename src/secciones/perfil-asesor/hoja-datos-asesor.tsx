import type { Asesor } from '@/entities/asesor/tipos'
import { formatearDesde } from '@/shared/fecha'

type Fila = { etiqueta: string; valor: string | null }

export function HojaDatosAsesor({ asesor }: { asesor: Asesor }) {
  const filas: Fila[] = [
    {
      etiqueta: 'Especialidades',
      valor: asesor.especialidades?.length ? asesor.especialidades.join(' · ') : null,
    },
    { etiqueta: 'Desde', valor: formatearDesde(asesor.desde) },
  ].filter((fila) => fila.valor != null)

  if (filas.length === 0) return null

  return (
    <dl className="dato border-(--linea) mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t pt-4">
      {filas.map((fila) => (
        <div key={fila.etiqueta} className="contents">
          <dt className="text-(--tenue)">{fila.etiqueta}</dt>
          <dd>{fila.valor}</dd>
        </div>
      ))}
    </dl>
  )
}
