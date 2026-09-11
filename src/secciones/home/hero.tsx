import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioUsd } from '@/shared/precio'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'
import { ETIQUETAS_ORIGEN } from './etiquetas-origen'

const PROMESAS = [
  'Daño principal y secundario, publicados',
  'Código de título, nunca oculto',
  'Precio puesto en Bolivia, con flete y aduana',
]

type Props = {
  vehiculo: Vehiculo | null
  totalLotes: number
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

function MarcadorPromesa() {
  return <span aria-hidden="true" className="bg-rojo mt-1 inline-block size-[7px] shrink-0" />
}

function TarjetaFlotante({ vehiculo }: { vehiculo: Vehiculo }) {
  const km = vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null
  const condiciones = vehiculo.origen === 'usa'

  return (
    <div className="bg-papel rounded-(--radius-panel) shadow-(--shadow-alzada) absolute inset-x-4 bottom-4 p-4 sm:inset-x-auto sm:right-4 sm:w-80">
      <div className="flex flex-wrap items-center gap-2">
        <span className="etiqueta bg-papel-hondo rounded-(--radius-chico) px-1.5 py-0.5">
          {ETIQUETAS_ORIGEN[vehiculo.origen]}
        </span>
        {vehiculo.origen === 'usa' && vehiculo.lote ? (
          <span className="dato text-(--tenue)">Lote {vehiculo.lote}</span>
        ) : null}
        {condiciones ? (
          <span className="ml-auto flex items-center gap-1.5">
            <BadgeCondicion valor={vehiculo.enciendeYAnda} />
            <BadgeCondicion valor={vehiculo.tieneLlave} />
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-semibold text-carbon">{vehiculo.titulo}</p>
      <dl className="dato mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-(--tenue)">
        {km ? (
          <div className="flex justify-between gap-2">
            <dt>Km</dt>
            <dd className="text-carbon">{km}</dd>
          </div>
        ) : null}
        {vehiculo.origen === 'usa' && vehiculo.danoPrincipal ? (
          <div className="flex justify-between gap-2">
            <dt>Daño</dt>
            <dd className="text-carbon">{vehiculo.danoPrincipal}</dd>
          </div>
        ) : null}
        {vehiculo.ubicacion ? (
          <div className="flex justify-between gap-2">
            <dt>Ubicación</dt>
            <dd className="text-carbon">{vehiculo.ubicacion}</dd>
          </div>
        ) : null}
      </dl>
      {vehiculo.origen === 'usa' && vehiculo.fechaSubasta ? (
        <p className="dato text-rojo mt-2">Cierra {vehiculo.fechaSubasta}</p>
      ) : null}
      <p className="dato text-tinta mt-2 text-base font-bold">
        {formatearPrecioUsd(vehiculo.precioUsd)}
      </p>
    </div>
  )
}

export function Hero({ vehiculo, totalLotes, botonContacto }: Props) {
  return (
    <section className="bg-tinta relative overflow-hidden">
      <div className="mx-auto flex max-w-(--ancho-max) flex-wrap">
        <div className="px-margen py-seccion basis-[480px] grow">
          <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
          <p className="etiqueta text-(--sobre-tinta)!">El Importador de vehículos</p>
          <h1 className="display mt-3 text-papel">
            El daño, el título
            <br />y el precio,
            <br />
            <span className="text-rojo-claro">antes de que pujes.</span>
          </h1>
          <p className="dato mt-6 max-w-prose text-(--sobre-tinta)">
            Vehículos de subasta en EE. UU., catálogo de China y unidades en oficina.
          </p>
          <ul className="mt-6 flex flex-col gap-2">
            {PROMESAS.map((promesa) => (
              <li key={promesa} className="dato flex items-start gap-2 text-(--sobre-tinta)">
                <MarcadorPromesa />
                {promesa}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {botonContacto}
            <Link
              href="/vehiculos"
              className="etiqueta hover:bg-noche-media/40 border-(--cota) flex h-12 items-center justify-center border px-6 text-(--sobre-tinta)!"
            >
              Ver los {totalLotes} lotes
            </Link>
          </div>
        </div>
        {vehiculo ? (
          <div className="relative min-h-96 basis-[480px] grow">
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
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-2/3"
              style={{
                background: 'linear-gradient(to top, rgba(4,16,28,.94), transparent)',
              }}
            />
            <TarjetaFlotante vehiculo={vehiculo} />
          </div>
        ) : null}
      </div>
    </section>
  )
}
