import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioBob, formatearPrecioUsd } from '@/shared/precio'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { ChipEstadoOrigen } from '@/shared/ui/origen-vehiculo'
import { CuentaRegresivaSubasta } from './cuenta-regresiva-subasta'

// Copy de este panel, no contrato de dominio — se duplica a propósito en vez
// de importarse de otra `secciones/` (el lint de capas no deja que se
// importen entre sí). Mismo patrón que `tarjeta-vehiculo.tsx`.
const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

const FORMATEADOR_REFERENCIA = new Intl.NumberFormat('es-BO')

function formatearReferenciaUsd(valor: number): string {
  return `$us ${FORMATEADOR_REFERENCIA.format(Math.round(valor))}`
}

function CabeceraPanel({ vehiculo }: { vehiculo: Vehiculo }) {
  // La ciudad de oficina ya la dice el chip («Disponible · Santa Cruz»): no se
  // repite en la línea de abajo. En `usa` es el patio de la subasta y sigue acá.
  const sede = vehiculo.origen === 'oficina' ? null : vehiculo.ubicacion
  const sedeYHora = [sede, vehiculo.fechaSubasta].filter(Boolean).join(' · ')

  return (
    <div
      className="rounded-t-(--radius-panel) px-4 py-4 text-papel"
      style={{ background: 'var(--color-noche-media)' }}
    >
      <div className="etiqueta flex items-center gap-2 text-(--sobre-tinta)">
        <span>{ETIQUETAS_ORIGEN[vehiculo.origen]}</span>
        <ChipEstadoOrigen
          origen={vehiculo.origen}
          condicion={vehiculo.condicion}
          ubicacion={vehiculo.ubicacion}
        />
      </div>
      <h1 className="display mt-1 text-2xl font-extrabold text-papel">{vehiculo.titulo}</h1>
      {sedeYHora ? <p className="dato mt-2 text-(--sobre-tinta)">{sedeYHora}</p> : null}
    </div>
  )
}

function BloquePrecioPanel({ vehiculo, mostrarBob }: { vehiculo: Vehiculo; mostrarBob: boolean }) {
  const precioBob = mostrarBob
    ? formatearPrecioBob(vehiculo.precioBob, vehiculo.precioBobHasta)
    : null

  return (
    <div>
      <p className="etiqueta">Puesto en Bolivia</p>
      <p className="display mt-1 text-3xl font-extrabold text-carbon">
        {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
      </p>
      {precioBob ? <p className="dato mt-1 text-(--tenue)">{precioBob}</p> : null}
      {vehiculo.precioNota ? (
        <p className="mt-2 text-sm text-(--tenue)">{vehiculo.precioNota}</p>
      ) : null}
    </div>
  )
}

function FilaReferencia({ etiqueta, valor }: { etiqueta: string; valor: number | null }) {
  if (valor == null) return null

  return (
    <div className="dato flex items-center justify-between border-t border-(--linea-2) py-2">
      <span className="text-(--tenue)">{etiqueta}</span>
      <span>{formatearReferenciaUsd(valor)}</span>
    </div>
  )
}

/** Solo cuando la ficha viene de un perfil: a quién le va a escribir. El
 * enlace va al perfil, sin `?asesor=`. */
function LineaAsesor({ asesor }: { asesor: { nombre: string; handle: string } }) {
  return (
    <p className="-mb-2 text-sm text-(--tenue)">
      Te atiende{' '}
      <Link
        href={`/a/${asesor.handle}`}
        className="inline-block py-0.5 font-semibold text-carbon underline"
      >
        {asesor.nombre}
      </Link>
    </p>
  )
}

function ControlComparador({
  enComparador,
  compararLleno,
  compararHref,
}: {
  enComparador: boolean
  compararLleno: boolean
  compararHref: string
}) {
  if (compararLleno) {
    return (
      <span className="etiqueta border-(--cota) flex h-10 items-center justify-center border px-4 text-(--tenue)">
        Comparador lleno
      </span>
    )
  }

  return (
    <a
      href={compararHref}
      className="etiqueta border-(--cota) flex h-10 items-center justify-center border px-4 hover:bg-papel-hondo"
    >
      {enComparador ? 'Quitar del comparador' : 'Agregar al comparador'}
    </a>
  )
}

type Props = {
  vehiculo: Vehiculo
  /** `web.ajustes.mostrar_bob`: sin esto en `true`, el precio en bolivianos no se publica. */
  mostrarBob: boolean
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
  /** El asesor de `?asesor=`, ya resuelto; sin él el contacto va a la cola. */
  asesor?: { nombre: string; handle: string } | null
  enComparador: boolean
  compararLleno: boolean
  compararHref: string
}

export function PanelAccion({
  vehiculo,
  mostrarBob,
  botonContacto,
  asesor,
  enComparador,
  compararLleno,
  compararHref,
}: Props) {
  const esUsa = vehiculo.origen === 'usa'

  return (
    <aside className="min-w-0 flex-[2_1_310px] self-start rounded-(--radius-panel) border border-(--cota) bg-papel shadow-(--shadow-carta) sticky top-6">
      <CabeceraPanel vehiculo={vehiculo} />

      <div className="flex flex-col gap-4 px-4 py-4">
        {esUsa && vehiculo.finSubastaUtc ? (
          <CuentaRegresivaSubasta finSubastaUtc={vehiculo.finSubastaUtc} />
        ) : null}

        <BloquePrecioPanel vehiculo={vehiculo} mostrarBob={mostrarBob} />
        <FilaReferencia etiqueta="Valor de mercado EE. UU." valor={vehiculo.valorMercadoUsaUsd} />

        {asesor ? <LineaAsesor asesor={asesor} /> : null}
        {botonContacto}
        <ControlComparador
          enComparador={enComparador}
          compararLleno={compararLleno}
          compararHref={compararHref}
        />
      </div>
    </aside>
  )
}
