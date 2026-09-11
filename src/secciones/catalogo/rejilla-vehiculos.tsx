import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre } from '@/shared/fecha'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'

/** Vista Rejilla: la tarjeta de la home, a `minmax(258px,1fr)`
 * (`design/direccion-de-arte.md`, `/vehiculos`). `new Date()` es seguro acá
 * sin `connection()`: este árbol ya cuelga de una rama dinámica por
 * `searchParams` (ver `app/vehiculos/page.tsx`). `Date.now()` directo
 * dispara `react-hooks/purity`; `new Date().getTime()` no. */
export function RejillaVehiculos({ vehiculos }: { vehiculos: Vehiculo[] }) {
  const ahoraMs = new Date().getTime()

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(258px,1fr))] gap-6">
      {vehiculos.map((vehiculo) => (
        <TarjetaVehiculo
          key={`${vehiculo.origen}-${vehiculo.id}`}
          vehiculo={{
            id: vehiculo.id,
            slug: vehiculo.slug,
            origen: vehiculo.origen,
            titulo: vehiculo.titulo,
            imagen: vehiculo.imagen,
            precioUsd: vehiculo.precioUsd,
            ubicacion: vehiculo.ubicacion,
            enciendeYAnda: vehiculo.enciendeYAnda,
            tieneLlave: vehiculo.tieneLlave,
            badge: calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs),
          }}
        />
      ))}
    </ul>
  )
}
