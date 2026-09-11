import Image from 'next/image'
import Link from 'next/link'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCierre } from '@/shared/ui/badge-cierre'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'

// Copy de esta vista, no contrato de dominio — mismo valor que en
// `shared/ui/tarjeta-vehiculo.tsx`, duplicado a propósito (ver esa nota).
const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}

function detalleMono(vehiculo: Vehiculo): string {
  return [
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
    vehiculo.transmision,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Vista Lista: fila de tres zonas, para leer — no lleva casilla de
 * comparar (`design/direccion-de-arte.md`, `/vehiculos`). `new Date()`
 * directo en vez de `Date.now()`: ver la nota de `rejilla-vehiculos.tsx`. */
export function ListaVehiculos({ vehiculos }: { vehiculos: Vehiculo[] }) {
  const ahoraMs = new Date().getTime()

  return (
    <ul className="border-(--linea) divide-y divide-(--linea-2) rounded-(--radius-panel) border">
      {vehiculos.map((vehiculo) => {
        const detalle = detalleMono(vehiculo)
        return (
          <li key={`${vehiculo.origen}-${vehiculo.id}`}>
            <Link
              href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
              className="hover:bg-[#F6F9FC] flex items-center gap-4 p-3 transition-colors duration-120"
            >
              <div className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-20 shrink-0 overflow-hidden sm:w-37.5">
                {vehiculo.imagen ? (
                  <Image
                    src={vehiculo.imagen}
                    alt={vehiculo.titulo}
                    fill
                    sizes="(min-width: 640px) 150px, 80px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="etiqueta text-(--tenue)">
                    {ETIQUETAS_ORIGEN[vehiculo.origen]}
                  </span>
                  <BadgeCondicion valor={vehiculo.enciendeYAnda} />
                  <BadgeCondicion valor={vehiculo.tieneLlave} />
                </div>
                <p className="mt-1 truncate font-semibold text-carbon">{vehiculo.titulo}</p>
                {detalle ? <p className="dato mt-1 truncate text-(--tenue)">{detalle}</p> : null}
              </div>
              <div className="flex w-24 shrink-0 flex-col items-end gap-1 text-right sm:w-32">
                <BadgeCierre
                  badge={calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)}
                />
                <span className="dato text-tinta font-medium">
                  {formatearPrecioUsd(vehiculo.precioUsd)}
                </span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
