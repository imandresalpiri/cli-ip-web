import Link from 'next/link'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import { BadgeCierre } from '@/shared/ui/badge-cierre'

export type LoteCierraHoy = {
  id: string
  slug: string
  origen: OrigenVehiculo
  titulo: string
  imagen: string | null
  precioUsd: number | null
  precioHastaUsd: number | null
  ubicacion: string | null
  badge: BadgeCierreValor | null
}

/** Tira «Cierran hoy» — scroll horizontal, sin librería de carrusel. Vacía →
 * no se renderiza (la resuelve `app/_composicion/cierran-hoy.tsx`, que ya
 * filtra a los que cierran hoy antes de llegar acá). */
export function CierranHoy({ vehiculos }: { vehiculos: LoteCierraHoy[] }) {
  if (vehiculos.length === 0) return null

  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Cierran hoy</h2>
        <ul className="mt-6 flex gap-4 overflow-x-auto pb-2">
          {vehiculos.map((vehiculo) => (
            <li key={`${vehiculo.origen}-${vehiculo.id}`} className="w-67 shrink-0">
              <Link
                href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
                className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) block border p-3 transition-shadow duration-160"
              >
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
                  <span className="absolute right-2 bottom-2">
                    <BadgeCierre badge={vehiculo.badge} />
                  </span>
                </div>
                <p className="mt-3 font-semibold text-carbon">{vehiculo.titulo}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  {vehiculo.ubicacion ? (
                    <span className="dato text-(--tenue)">{vehiculo.ubicacion}</span>
                  ) : null}
                  <span className="dato text-tinta">
                    {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
