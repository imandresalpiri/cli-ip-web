import Image from 'next/image'
import Link from 'next/link'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioUsd } from '@/shared/precio'

type Props = { vehiculos: Vehiculo[] }

export function InventarioReciente({ vehiculos }: Props) {
  if (vehiculos.length === 0) return null

  return (
    <section className="border-(--regla) py-seccion border-t">
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <div className="flex items-baseline justify-between">
          <h2 className="etiqueta">Inventario reciente</h2>
          <Link
            href="/vehiculos"
            className="etiqueta hover:text-tinta-oscura -my-1.75 inline-block py-1.75"
          >
            Ver todo el catálogo
          </Link>
        </div>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehiculos.map((vehiculo) => (
            <li key={`${vehiculo.origen}-${vehiculo.id}`}>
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
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <p className="mt-3 font-semibold text-carbon">{vehiculo.titulo}</p>
                <p className="dato text-tinta mt-1">{formatearPrecioUsd(vehiculo.precioUsd)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
