import Image from 'next/image'
import Link from 'next/link'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { formatearPrecioUsd } from '@/shared/precio'

const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

export function TarjetaVehiculo({ vehiculo }: { vehiculo: Vehiculo }) {
  const datos = [
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
    vehiculo.transmision,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Link
      href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
      className="border-(--regla) hover:bg-papel-hondo block border p-3"
    >
      <div className="bg-papel-hondo relative aspect-4/3 w-full">
        {vehiculo.imagen ? (
          <Image
            src={vehiculo.imagen}
            alt={vehiculo.titulo}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover"
          />
        ) : null}
        <span className="etiqueta bg-papel/90 absolute left-0 top-0 px-2 py-1">
          {ETIQUETAS_ORIGEN[vehiculo.origen]}
        </span>
      </div>
      <p className="mt-3 font-semibold text-carbon">{vehiculo.titulo}</p>
      {datos ? <p className="dato mt-1 text-(--tenue)">{datos}</p> : null}
      <p className="dato text-tinta mt-1">{formatearPrecioUsd(vehiculo.precioUsd)}</p>
    </Link>
  )
}
