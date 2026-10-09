import Link from 'next/link'
import type { ReactNode } from 'react'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { promesaOrigen } from '@/shared/promesa-origen'
import type { EstadoRemate, OrigenVehiculo } from '@/shared/tipos/dominio'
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
  /** `estadoRemate()` de `entities/vehiculo/estado-remate.ts`: quien arma el
   * lote lo calcula, la tarjeta no recalcula por origen. */
  estado: EstadoRemate
  badge: BadgeCierreValor | null
}

/** Una sola línea de contexto bajo el título, según el estado del lote
 * (`design/arquitectura-informacion-catalogo.md`, C.5): `usa` dice su
 * condición — y «Sin fecha» o «Cerrada» cuando no hay cuenta regresiva, que
 * antes iban sueltos sobre la foto —, `china` su promesa de origen y
 * `oficina` nada: su ciudad ya está en el chip de la foto. El patio de la
 * subasta de EE. UU. no se pinta acá: va en Lista y en la ficha. */
function LineaContexto({ vehiculo }: { vehiculo: LoteVehiculo }) {
  if (vehiculo.origen === 'usa') {
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <BadgesCondicionUsa
          enciendeYAnda={vehiculo.enciendeYAnda}
          tieneLlave={vehiculo.tieneLlave}
        />
        {vehiculo.estado === 'sin-fecha' ? (
          <span className="etiqueta text-(--tenue)!">Sin fecha</span>
        ) : null}
        {vehiculo.estado === 'cerrada' ? (
          <span className="etiqueta text-(--tenue)!">Cerrada</span>
        ) : null}
      </div>
    )
  }

  const promesa = promesaOrigen(vehiculo.origen)
  return promesa ? (
    <p className="mt-1 font-mono text-(length:--paso--2) text-(--tenue)">{promesa}</p>
  ) : null
}

/** La tarjeta de lote del sitio entero: home (lotes destacados), «Lotes
 * parecidos» de la ficha, la vista Rejilla de `/vehiculos` y el inventario
 * de `/a/[handle]` la reusan tal cual — el ancho de la rejilla que la
 * contiene es cosa del `<ul>` de quien la llama, no de la tarjeta.
 *
 * Sobre la foto va solo lo que tiene placa: el origen (arriba a la
 * izquierda), el chip de estado (arriba a la derecha) y, abajo a la derecha,
 * el badge rojo de una subasta `abierta`. Ningún texto suelto en `--tenue`.
 *
 * `casillaComparar` es opcional y solo la pasa la vista Rejilla del
 * catálogo (`design/direccion-de-arte.md`, `/vehiculos`) — home y «Lotes
 * parecidos» no tienen comparador y no la reciben. La tarjeta entera sigue
 * siendo clicable con un enlace estirado (`after:absolute after:inset-0`)
 * en el título, no envolviendo toda la tarjeta: la casilla vive hermana del
 * título con `z-10`, nunca anidada dentro de su `<a>` — mismo patrón que ya
 * resolvió `features/catalogo/componentes/tabla-vehiculos.tsx`. Su área de
 * toque es de 44×44; el margen negativo la devuelve a la línea del título
 * sin agrandar la tarjeta. */
export function TarjetaVehiculo({
  vehiculo,
  casillaComparar,
}: {
  vehiculo: LoteVehiculo
  casillaComparar?: ReactNode
}) {
  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative border p-3 transition-shadow duration-160">
        <div
          data-zona="foto"
          className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-full overflow-hidden"
        >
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
              className="etiqueta bg-papel/90 rounded-(--radius-chico) shrink-0 px-1.5 py-0.5"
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
          {vehiculo.estado === 'abierta' ? (
            <span className="absolute right-2 bottom-2">
              <BadgeCierre badge={vehiculo.badge} />
            </span>
          ) : null}
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <Link
            href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
            className="after:absolute after:inset-0 line-clamp-2 font-semibold text-carbon"
          >
            {vehiculo.titulo}
          </Link>
          {casillaComparar ? <span className="-my-3 -mr-3 shrink-0">{casillaComparar}</span> : null}
        </div>
        <LineaContexto vehiculo={vehiculo} />
        <div className="mt-2">
          <BloquePrecioLote vehiculo={vehiculo} />
        </div>
      </div>
    </li>
  )
}
