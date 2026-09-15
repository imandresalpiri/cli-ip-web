import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCierre } from './badge-cierre'
import { BadgeCondicion } from './badge-condicion'

// Copy de esta tarjeta, no contrato de dominio — se duplica a propósito en
// vez de importarse de `secciones/home/etiquetas-origen.ts` (el lint de
// capas no permite que `secciones` se importen entre sí).
const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}

export type LoteVehiculo = {
  id: string
  slug: string
  origen: OrigenVehiculo
  titulo: string
  imagen: string | null
  precioUsd: number | null
  ubicacion: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  badge: BadgeCierreValor | null
}

/** La tarjeta de lote del sitio entero: home (lotes destacados), «Lotes
 * parecidos» de la ficha y la vista Rejilla de `/vehiculos` la reusan tal
 * cual — el ancho de la rejilla que la contiene es cosa del `<ul>` de quien
 * la llama, no de la tarjeta.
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
  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative border p-3 transition-shadow duration-160">
        <div className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-full overflow-hidden">
          {vehiculo.imagen ? (
            <Image
              src={vehiculo.imagen}
              alt={vehiculo.titulo}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          ) : null}
          <div className="absolute inset-x-2 top-2 flex items-center gap-1.5">
            <span className="etiqueta bg-papel/90 rounded-(--radius-chico) px-1.5 py-0.5">
              {ETIQUETAS_ORIGEN[vehiculo.origen]}
            </span>
            <span className="ml-auto flex items-center gap-1">
              <BadgeCondicion valor={vehiculo.enciendeYAnda} />
              <BadgeCondicion valor={vehiculo.tieneLlave} />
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
        <div className="mt-1 flex items-center justify-between gap-2">
          {vehiculo.ubicacion ? (
            <span className="dato text-(--tenue)">{vehiculo.ubicacion}</span>
          ) : null}
          <span className="dato text-tinta">{formatearPrecioUsd(vehiculo.precioUsd)}</span>
        </div>
      </div>
    </li>
  )
}
