import { createSerializer } from 'nuqs/server'
import { ORDENES_CATALOGO, type OrdenCatalogo } from '@/entities/vehiculo/orden'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

const ETIQUETAS_ORDEN: Record<OrdenCatalogo, string> = {
  cierre: 'Cierre más próximo',
  precio_asc: 'Puesto en Bolivia: menor a mayor',
  precio_desc: 'Puesto en Bolivia: mayor a menor',
  anio: 'Año',
  km: 'Kilometraje',
  recientes: 'Recién publicados',
}

type Props = { estado: EstadoUrlCatalogo; basePath: string }

// Enlaces server-rendered, no un `<select>` con `onChange`: la dirección de
// arte reserva la bandeja de comparación y el selector de vista como los
// únicos componentes cliente nuevos del catálogo — ver docs/DECISIONES.md.
export function SelectorOrden({ estado, basePath }: Props) {
  return (
    <ul aria-label="Ordenar por" className="dato flex flex-wrap items-center gap-x-4 gap-y-1">
      {ORDENES_CATALOGO.map((orden) => {
        const activo = estado.orden === orden
        return (
          <li key={orden}>
            <a
              href={serializar(basePath, { ...estado, orden, pagina: null })}
              aria-current={activo ? 'true' : undefined}
              className={activo ? 'text-tinta font-medium' : 'text-tenue'}
            >
              {ETIQUETAS_ORDEN[orden]}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
