import { createSerializer } from 'nuqs/server'
import { alternarComparacion, formatearIdComparacion } from '@/entities/vehiculo/comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)
const serializarComparar = createSerializer({ comparar: parsersFiltrosCatalogo.comparar })

type Props = { estado: EstadoUrlCatalogo; basePath: string; vehiculos: Vehiculo[] }

/** Pegada al fondo cuando hay 2 o 3 lotes marcados — con 1 solo no aparece
 * (`design/direccion-de-arte.md`). Server Component: no hace falta estado de
 * cliente, `×` y el botón final son enlaces como el resto del catálogo. La
 * etiqueta de la píldora usa el título real si el lote está en la página
 * actual, si no cae al slug legible — ver decisión 2 del plan.
 *
 * `bottom-12 md:bottom-0`: en móvil el botón «Filtros» de
 * `filtros-catalogo-movil.tsx` ya ocupa `bottom-0` con `h-12` fijo, así que
 * la bandeja se apila un nivel arriba en vez de superponerse — la altura del
 * botón no cambia nunca, no hace falta medir nada en el cliente. En
 * escritorio no hay botón «Filtros» con quien compartir el borde. */
export function BandejaComparacion({ estado, basePath, vehiculos }: Props) {
  const comparar = estado.comparar ?? []
  if (comparar.length < 2) return null

  const porId = new Map(vehiculos.map((v) => [`${v.origen}:${v.slug}`, v]))

  return (
    <div className="bg-noche-media fixed inset-x-0 bottom-12 z-20 md:bottom-0">
      <div className="px-margen mx-auto flex max-w-(--ancho-max) flex-wrap items-center gap-3 py-3">
        <span className="etiqueta text-(--sobre-tinta)!">Comparando</span>
        <ul className="flex flex-wrap items-center gap-2">
          {comparar.map((id) => {
            const vehiculo = porId.get(id)
            const etiqueta = vehiculo?.titulo ?? formatearIdComparacion(id)
            const hrefQuitar = serializar(basePath, {
              ...estado,
              comparar: alternarComparacion(comparar, id),
            })
            return (
              <li key={id}>
                <a
                  href={hrefQuitar}
                  rel="nofollow"
                  className="dato text-carbon rounded-pildora flex items-center gap-1.5 bg-papel px-3 py-1"
                >
                  {etiqueta}
                  <span
                    aria-hidden
                    className="text-papel flex size-4 items-center justify-center rounded-full"
                    style={{ background: 'var(--color-tinta)' }}
                  >
                    ×
                  </span>
                  <span className="sr-only">Quitar de la comparación</span>
                </a>
              </li>
            )
          })}
        </ul>
        <a
          href={serializarComparar('/comparar', { comparar })}
          rel="nofollow"
          className="etiqueta bg-rojo hover:bg-rojo-oscuro ml-auto flex h-10 items-center px-4 text-papel!"
        >
          Ver comparación
        </a>
      </div>
    </div>
  )
}
