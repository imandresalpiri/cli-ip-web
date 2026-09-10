import Image from 'next/image'
import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioUsd } from '@/shared/precio'
import { LaminaTecnica } from '@/shared/ui/lamina-tecnica'

type Props = {
  vehiculo: Vehiculo | null
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

const CAMPOS: { etiqueta: string; obtener: (v: Vehiculo) => string | null }[] = [
  { etiqueta: 'Año', obtener: (v) => v.anio?.toString() ?? null },
  { etiqueta: 'Km', obtener: (v) => (v.km != null ? `${v.km.toLocaleString('es-BO')} km` : null) },
  { etiqueta: 'Transmisión', obtener: (v) => v.transmision },
  { etiqueta: 'Combustible', obtener: (v) => v.combustible },
]

function LaminaVehiculo({ vehiculo }: { vehiculo: Vehiculo }) {
  return (
    <div className="border-(--regla) relative border p-4">
      <LaminaTecnica />
      <div className="bg-papel-hondo relative aspect-4/3 w-full">
        {vehiculo.imagen ? (
          <Image
            src={vehiculo.imagen}
            alt={vehiculo.titulo}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <p className="etiqueta mt-3">{vehiculo.titulo}</p>
      <dl className="dato mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {CAMPOS.map(({ etiqueta, obtener }) => {
          const valor = obtener(vehiculo)
          if (!valor) return null
          return (
            <div key={etiqueta} className="flex justify-between gap-2">
              <dt className="text-(--tenue)">{etiqueta}</dt>
              <dd>{valor}</dd>
            </div>
          )
        })}
      </dl>
      <p className="dato text-tinta mt-3">{formatearPrecioUsd(vehiculo.precioUsd)}</p>
    </div>
  )
}

function LaminaVacia() {
  return (
    <div className="border-(--regla) relative flex min-h-64 items-center justify-center border p-12 text-center">
      <LaminaTecnica />
      <p className="etiqueta">
        Catálogo en preparación — escribinos y te avisamos apenas publiquemos
      </p>
    </div>
  )
}

export function HeroHojaTecnica({ vehiculo, botonContacto }: Props) {
  return (
    <section className="border-(--regla) py-seccion relative overflow-hidden border-b">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto grid max-w-(--ancho-max) gap-8 lg:grid-cols-2">
        <div>
          <p className="etiqueta">El Importador de vehículos</p>
          <h1 className="display text-carbon mt-2">
            El daño, el título
            <br />y el precio,
            <br />
            <span className="text-rojo">antes de que pujes.</span>
          </h1>
          <p className="mt-6 max-w-prose text-(--tenue)">
            Vehículos de subasta en EE. UU., catálogo de China y unidades en oficina. Publicamos el
            daño, el código de título y el rango puesto en Bolivia antes de que decidas.
          </p>
          <div className="mt-8">{botonContacto}</div>
        </div>
        {vehiculo ? <LaminaVehiculo vehiculo={vehiculo} /> : <LaminaVacia />}
      </div>
    </section>
  )
}
