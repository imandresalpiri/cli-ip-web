import { createSerializer } from 'nuqs/server'
import { TAMANO_PAGINA_CATALOGO } from '@/entities/vehiculo/paginacion'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

type Props = { estado: EstadoUrlCatalogo; total: number; basePath: string }

export function PaginacionCatalogo({ estado, total, basePath }: Props) {
  const totalPaginas = Math.ceil(total / TAMANO_PAGINA_CATALOGO)
  if (totalPaginas <= 1) return null

  const pagina = estado.pagina
  const desde = total === 0 ? 0 : (pagina - 1) * TAMANO_PAGINA_CATALOGO + 1
  const hasta = Math.min(pagina * TAMANO_PAGINA_CATALOGO, total)
  const paginas = Array.from({ length: totalPaginas }, (_, indice) => indice + 1)

  function href(destino: number) {
    return serializar(basePath, { ...estado, pagina: destino })
  }

  return (
    <nav aria-label="Paginación del catálogo" className="dato flex flex-wrap items-center gap-4">
      <span className="text-tenue">
        {desde}–{hasta} de {total} lotes
      </span>
      <ul className="flex flex-wrap items-center gap-1">
        {pagina > 1 && (
          <li>
            <a href={href(pagina - 1)} className="etiqueta px-2 py-1">
              Anterior
            </a>
          </li>
        )}
        {paginas.map((numero) => (
          <li key={numero}>
            <a
              href={href(numero)}
              aria-current={numero === pagina ? 'page' : undefined}
              className={
                numero === pagina
                  ? 'bg-tinta text-papel rounded-chico px-2 py-1'
                  : 'etiqueta px-2 py-1'
              }
            >
              {numero}
            </a>
          </li>
        ))}
        {pagina < totalPaginas && (
          <li>
            <a href={href(pagina + 1)} className="etiqueta px-2 py-1">
              Siguiente
            </a>
          </li>
        )}
      </ul>
    </nav>
  )
}
