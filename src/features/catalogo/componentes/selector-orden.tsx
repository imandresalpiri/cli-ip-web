import { createSerializer } from 'nuqs/server'
import { ORDENES_CATALOGO, type OrdenCatalogo } from '@/entities/vehiculo/orden'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

export const ETIQUETAS_ORDEN: Record<OrdenCatalogo, string> = {
  cierre: 'Cierre más próximo',
  precio_asc: 'Puesto en Bolivia: menor a mayor',
  precio_desc: 'Puesto en Bolivia: mayor a menor',
  anio: 'Año',
  km: 'Kilometraje',
  recientes: 'Recién publicados',
}

type Props = { estado: EstadoUrlCatalogo; basePath: string }

// `<details>`/`<summary>` nativo, no un `<select>` con `onChange` ni un
// componente cliente: mismo patrón que cada faceta del panel de filtros
// (`campos-filtro.tsx`), y el anillo de foco de `summary` ya está resuelto en
// `design/tokens.css`. Enlaces server-rendered adentro, como antes — la
// dirección de arte reserva la bandeja de comparación y el selector de vista
// como los únicos componentes cliente nuevos del catálogo, ver
// docs/DECISIONES.md. El `<summary>` muestra el criterio activo para que el
// estado se lea sin abrir nada (`design/direccion-de-arte.md`, `/vehiculos`).
export function SelectorOrden({ estado, basePath }: Props) {
  return (
    <details className="dato relative min-w-0">
      <summary className="etiqueta cursor-pointer select-none whitespace-nowrap py-1">
        Ordenar: {ETIQUETAS_ORDEN[estado.orden]}
      </summary>
      <ul
        aria-label="Ordenar por"
        className="border-(--cota) rounded-(--radius) bg-papel shadow-(--shadow-alzada) absolute z-20 mt-1.5 flex flex-col gap-1 border p-2"
      >
        {ORDENES_CATALOGO.map((orden) => {
          const activo = estado.orden === orden
          return (
            <li key={orden}>
              <a
                href={serializar(basePath, { ...estado, orden, pagina: null })}
                rel="nofollow"
                aria-current={activo ? 'true' : undefined}
                className={
                  activo
                    ? 'text-tinta block whitespace-nowrap px-2 py-1 font-medium'
                    : 'text-tenue hover:text-carbon block whitespace-nowrap px-2 py-1'
                }
              >
                {ETIQUETAS_ORDEN[orden]}
              </a>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
