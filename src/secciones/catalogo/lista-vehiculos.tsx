import Link from 'next/link'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { calcularBadgeCierre } from '@/shared/fecha'
import { BadgeCierre } from '@/shared/ui/badge-cierre'
import { BadgesCondicionUsa } from '@/shared/ui/badges-condicion-usa'
import { ChipEstadoOrigen, COLOR_ORIGEN, ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { BloquePrecioLote } from '@/shared/ui/precio-lote'

function detalleMono(vehiculo: Vehiculo): string {
  return [
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
    etiquetaTransmision(vehiculo.transmision),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Vista Lista: fila de tres zonas, para leer — no lleva casilla de
 * comparar (`design/direccion-de-arte.md`, `/vehiculos`). Misma jerarquía
 * que la tarjeta (`shared/ui/tarjeta-vehiculo.tsx`): el ancla «Puesto en
 * Bolivia» es el número dominante de la zona derecha, la referencia va chica
 * y gris arriba cuando existe, y el origen se lee por color y por
 * `ChipEstadoOrigen` en vez de un guion para `china`/`oficina`, donde los
 * badges de condición de `usa` son estructuralmente `null`. `new Date()`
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
                  <img
                    src={vehiculo.imagen}
                    alt={vehiculo.titulo}
                    width={150}
                    height={100}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="etiqueta"
                    style={
                      COLOR_ORIGEN[vehiculo.origen]
                        ? { color: COLOR_ORIGEN[vehiculo.origen] }
                        : undefined
                    }
                  >
                    {ETIQUETAS_ORIGEN[vehiculo.origen]}
                  </span>
                  {vehiculo.origen === 'usa' ? (
                    <BadgesCondicionUsa
                      enciendeYAnda={vehiculo.enciendeYAnda}
                      tieneLlave={vehiculo.tieneLlave}
                    />
                  ) : (
                    <ChipEstadoOrigen
                      origen={vehiculo.origen}
                      condicion={vehiculo.condicion}
                      ubicacion={vehiculo.ubicacion}
                    />
                  )}
                </div>
                <p className="mt-1 truncate font-semibold text-carbon">{vehiculo.titulo}</p>
                {detalle ? <p className="dato mt-1 truncate text-(--tenue)">{detalle}</p> : null}
              </div>
              <div className="flex w-32 shrink-0 flex-col items-end gap-1 text-right sm:w-44">
                <BadgeCierre
                  badge={calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)}
                />
                <BloquePrecioLote vehiculo={vehiculo} />
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
