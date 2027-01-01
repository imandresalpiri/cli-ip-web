import { createSerializer } from 'nuqs/server'
import { alternarComparacion } from '@/entities/vehiculo/comparacion'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

type Props = {
  id: string
  comparar: string[]
  estado: EstadoUrlCatalogo
  basePath: string
  etiqueta: string
}

/** La columna 1 de la tabla: un enlace estilizado como casilla, no un
 * `<input>` — la tabla entera es Server Component, y `alternarComparacion`
 * ya es pura, así que el estado "siguiente" se calcula en el servidor y el
 * click es una navegación como cualquier otro control del catálogo. Caja
 * visible de 20px dentro de un área de toque de 44×44
 * (`design/arquitectura-informacion-catalogo.md`, F). */
export function CasillaComparar({ id, comparar, estado, basePath, etiqueta }: Props) {
  const marcado = comparar.includes(id)
  const siguiente = alternarComparacion(comparar, id)
  const href = serializar(basePath, { ...estado, comparar: siguiente.length ? siguiente : null })

  return (
    <a
      href={href}
      rel="nofollow"
      role="checkbox"
      aria-checked={marcado}
      aria-label={`Comparar ${etiqueta}`}
      className="relative z-10 flex size-11 items-center justify-center"
    >
      <span
        aria-hidden="true"
        className={
          marcado
            ? 'bg-tinta text-papel flex size-5 items-center justify-center rounded-(--radius-chico) text-xs'
            : 'border-(--cota) size-5 rounded-(--radius-chico) border'
        }
      >
        {marcado ? '✓' : null}
      </span>
    </a>
  )
}
