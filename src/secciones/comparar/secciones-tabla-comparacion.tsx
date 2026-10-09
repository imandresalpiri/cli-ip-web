import type {
  CeldaComparacion,
  FilaComparacion,
  SeccionComparacion,
} from '@/entities/vehiculo/filas-comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'

// Las filas de campo de `/comparar`, agrupadas en secciones
// (`design/arquitectura-informacion-catalogo.md`, E.1 y E.4). Se separan de la
// cabecera y del pie para que cada archivo haga una sola cosa.

function ValorCelda({ celda, ancla }: { celda: CeldaComparacion; ancla: boolean }) {
  if (celda.tipo !== 'valor') {
    return <span className="text-(--tenue) font-normal">{celda.texto}</span>
  }
  if (celda.urgente) {
    return (
      <span className="text-rojo flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] inline-block size-[7px] shrink-0 rounded-full"
        />
        {celda.texto}
      </span>
    )
  }
  // `div` y no `p`: la regla global `p { text-wrap: pretty }` de `tokens.css`
  // no tiene capa y le gana a cualquier utilidad de espacio en blanco.
  if (ancla) {
    return <div className="text-(length:--paso-1) font-bold tabular-nums">{celda.texto}</div>
  }
  return <span>{celda.texto}</span>
}

function FilaCampo({
  fila,
  vehiculos,
  conAgregar,
}: {
  fila: FilaComparacion
  vehiculos: Vehiculo[]
  conAgregar: boolean
}) {
  const fondo = fila.coincide ? 'bg-papel' : 'bg-[#F6F9FC]'
  const peso = fila.coincide ? 'font-normal text-(--tenue)' : 'font-medium text-carbon'

  return (
    <tr
      data-coincide={fila.coincide ? '' : undefined}
      className={`${fondo} border-t border-(--linea-2)`}
    >
      <th
        scope="row"
        className={`dato sticky left-0 z-10 px-2 py-3 text-left font-semibold text-carbon @min-[640px]:px-4 ${fondo}`}
      >
        {fila.etiqueta}
      </th>
      {fila.celdas.map((celda, indice) => (
        <td
          key={vehiculos[indice]?.id ?? indice}
          className={`${fila.ancla ? '' : 'dato'} px-2 py-3 align-top @min-[640px]:px-4 ${fila.ancla ? 'text-carbon' : peso}`}
        >
          <ValorCelda celda={celda} ancla={fila.ancla} />
        </td>
      ))}
      {conAgregar ? <td className="p-0" /> : null}
    </tr>
  )
}

/** Una sección de campos: su `<tbody>` con el `<th scope="rowgroup">` que la
 * titula y sus filas (E.4). */
export function SeccionTabla({
  seccion,
  vehiculos,
  columnas,
}: {
  seccion: SeccionComparacion
  vehiculos: Vehiculo[]
  columnas: number
}) {
  return (
    <tbody>
      <tr data-seccion="" className="border-t border-(--linea-2)">
        <th scope="rowgroup" colSpan={columnas} className="bg-papel-hondo p-0 text-left">
          {/* El rótulo se ancla a la izquierda para seguir a la vista cuando
              la tabla desplaza en horizontal. */}
          <span className="etiqueta sticky left-0 inline-block px-2 py-2 @min-[640px]:px-4">
            {seccion.titulo}
          </span>
        </th>
      </tr>
      {seccion.filas.map((fila) => (
        <FilaCampo
          key={fila.etiqueta}
          fila={fila}
          vehiculos={vehiculos}
          conAgregar={columnas > vehiculos.length + 1}
        />
      ))}
    </tbody>
  )
}
