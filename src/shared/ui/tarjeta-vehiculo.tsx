import Link from 'next/link'
import type { ReactNode } from 'react'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { promesaOrigen } from '@/shared/promesa-origen'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgesCondicionUsa } from './badges-condicion-usa'
import { BadgeCierre } from './badge-cierre'
import { ChipEstadoOrigen, COLOR_ORIGEN, ETIQUETAS_ORIGEN } from './origen-vehiculo'
import { type DatosPrecioLote, BloquePrecioLote } from './precio-lote'

export type LoteVehiculo = DatosPrecioLote & {
  id: string
  slug: string
  origen: OrigenVehiculo
  titulo: string
  imagen: string | null
  condicion: string | null
  ubicacion: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  badge: BadgeCierreValor | null
}

/** La tarjeta de lote del sitio entero: home (lotes destacados), «Lotes
 * parecidos» de la ficha, la vista Rejilla de `/vehiculos` y el inventario
 * de `/a/[handle]` la reusan tal cual — el ancho de la rejilla que la
 * contiene es cosa del `<ul>` de quien la llama, no de la tarjeta.
 *
 * `casillaComparar` es opcional y solo la pasa la vista Rejilla del
 * catálogo (`design/direccion-de-arte.md`, `/vehiculos`) — home y «Lotes
 * parecidos» no tienen comparador y no la reciben. La tarjeta entera sigue
 * siendo clicable con un enlace estirado (`after:absolute after:inset-0`)
 * en el título, no envolviendo toda la tarjeta: la casilla vive hermana del
 * título con `z-10`, nunca anidada dentro de su `<a>` — mismo patrón que ya
 * resolvió `features/catalogo/componentes/tabla-vehiculos.tsx`. */
export function TarjetaVehiculo({
  vehiculo,
  casillaComparar,
}: {
  vehiculo: LoteVehiculo
  casillaComparar?: ReactNode
}) {
  const promesa = promesaOrigen(vehiculo.origen)

  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative border p-3 transition-shadow duration-160">
        <div className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-full overflow-hidden">
          {vehiculo.imagen ? (
            <img
              src={vehiculo.imagen}
              alt={vehiculo.titulo}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-x-2 top-2 flex items-center gap-1.5">
            <span
              className="etiqueta bg-papel/90 rounded-(--radius-chico) px-1.5 py-0.5"
              style={
                COLOR_ORIGEN[vehiculo.origen] ? { color: COLOR_ORIGEN[vehiculo.origen] } : undefined
              }
            >
              {ETIQUETAS_ORIGEN[vehiculo.origen]}
            </span>
            <span className="ml-auto min-w-0">
              <ChipEstadoOrigen
                origen={vehiculo.origen}
                condicion={vehiculo.condicion}
                ubicacion={vehiculo.ubicacion}
              />
            </span>
          </div>
          <span className="absolute right-2 bottom-2">
            <BadgeCierre badge={vehiculo.badge} />
          </span>
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <Link
            href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
            className="after:absolute after:inset-0 font-semibold text-carbon"
          >
            {vehiculo.titulo}
          </Link>
          {casillaComparar}
        </div>
        {vehiculo.origen === 'usa' ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <BadgesCondicionUsa
              enciendeYAnda={vehiculo.enciendeYAnda}
              tieneLlave={vehiculo.tieneLlave}
            />
          </div>
        ) : null}
        {(vehiculo.ubicacion ?? promesa) ? (
          <p className="mt-1 font-mono text-(length:--paso--2) text-(--tenue)">
            {vehiculo.ubicacion ?? promesa}
          </p>
        ) : null}
        <div className="mt-2">
          <BloquePrecioLote vehiculo={vehiculo} />
        </div>
      </div>
    </li>
  )
}
