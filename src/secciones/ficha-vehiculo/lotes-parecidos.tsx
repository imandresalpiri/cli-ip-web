import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'

/** Banda de cierre de la ficha. Vacía → no se renderiza. */
export function LotesParecidos({
  vehiculos,
  asesorHandle,
}: {
  vehiculos: LoteVehiculo[]
  /** El de la ficha abierta, si tiene: se mantiene de ficha en ficha. */
  asesorHandle?: string | undefined
}) {
  if (vehiculos.length === 0) return null

  return (
    <section className="bg-papel-hondo">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Lotes parecidos</h2>
        <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(258px,1fr))] gap-6">
          {vehiculos.map((vehiculo) => (
            <TarjetaVehiculo
              key={`${vehiculo.origen}-${vehiculo.id}`}
              vehiculo={vehiculo}
              asesorHandle={asesorHandle}
            />
          ))}
        </ul>
      </div>
    </section>
  )
}
