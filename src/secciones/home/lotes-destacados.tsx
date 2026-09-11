import Image from 'next/image'
import Link from 'next/link'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'
import { BadgeCierre } from './badge-cierre'
import { ETIQUETAS_ORIGEN } from './etiquetas-origen'

export type LoteDestacado = {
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

/** Rejilla `auto-fill minmax(272px,1fr)`. Vacía → no se renderiza. */
export function LotesDestacados({ vehiculos }: { vehiculos: LoteDestacado[] }) {
  if (vehiculos.length === 0) return null

  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex items-baseline justify-between">
          <h2 className="etiqueta">Lotes destacados</h2>
          <Link href="/vehiculos" className="etiqueta hover:text-tinta-oscura">
            Ver todo el catálogo
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-6">
          {vehiculos.map((vehiculo) => (
            <li key={`${vehiculo.origen}-${vehiculo.id}`}>
              <Link
                href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
                className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) block border p-3 transition-shadow duration-160"
              >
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
                <p className="mt-3 font-semibold text-carbon">{vehiculo.titulo}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  {vehiculo.ubicacion ? (
                    <span className="dato text-(--tenue)">{vehiculo.ubicacion}</span>
                  ) : null}
                  <span className="dato text-tinta">{formatearPrecioUsd(vehiculo.precioUsd)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
