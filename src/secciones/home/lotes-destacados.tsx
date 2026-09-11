import Link from 'next/link'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'

export type LoteDestacado = LoteVehiculo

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
            <TarjetaVehiculo key={`${vehiculo.origen}-${vehiculo.id}`} vehiculo={vehiculo} />
          ))}
        </ul>
      </div>
    </section>
  )
}
