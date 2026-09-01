import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { TarjetaVehiculo } from './tarjeta-vehiculo'

export function RejillaVehiculos({ vehiculos }: { vehiculos: Vehiculo[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {vehiculos.map((vehiculo) => (
        <li key={`${vehiculo.origen}-${vehiculo.id}`}>
          <TarjetaVehiculo vehiculo={vehiculo} />
        </li>
      ))}
    </ul>
  )
}
