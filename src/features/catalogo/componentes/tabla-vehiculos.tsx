import Image from 'next/image'
import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre, finDeHoyEnLaPaz } from '@/shared/fecha'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'
import { ChipEstadoOrigen, ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { AnclaPrecioLote, ReferenciaPrecioLote } from '@/shared/ui/precio-lote'
import { columnasOrden, EncabezadoTabla } from './tabla-vehiculos-encabezado'
import { type EstadoUrlCatalogo } from '../esquemas/filtros'

type FabricaCasillaComparar = (idComparacion: string, etiqueta: string) => ReactNode

type Props = {
  vehiculos: Vehiculo[]
  estado: EstadoUrlCatalogo
  basePath: string
  /** Sin esto (el perfil del asesor, que nunca tuvo bandeja de comparación),
   * la columna entera desaparece, no solo se vacía — mismo contrato opcional
   * que ya usa `RejillaVehiculos` (`docs/DECISIONES.md`, 2026-09-16). */
  casillaComparar?: FabricaCasillaComparar
}

function CeldaCierra({
  finSubastaUtc,
  origen,
  ahoraMs,
  finDeHoyUtc,
}: {
  finSubastaUtc: string | null
  origen: OrigenVehiculo
  ahoraMs: number
  finDeHoyUtc: string
}) {
  const badge = calcularBadgeCierre(finSubastaUtc, origen, ahoraMs)
  if (!badge) return <span className="text-tenue">—</span>

  const cierraHoy = finSubastaUtc != null && finSubastaUtc <= finDeHoyUtc && badge.urgente
  if (!cierraHoy) return <span className="text-tenue">{badge.texto}</span>

  return (
    <span className="text-rojo flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] inline-block size-[7px] shrink-0 rounded-full"
      />
      {badge.texto}
    </span>
  )
}

function CeldaFoto({ vehiculo }: { vehiculo: Vehiculo }) {
  return (
    <div className="bg-papel-hondo rounded-chico relative h-12 w-17.5 overflow-hidden">
      {vehiculo.imagen ? (
        <Image
          src={vehiculo.imagen}
          alt={vehiculo.titulo}
          fill
          sizes="70px"
          className="object-cover"
        />
      ) : null}
    </div>
  )
}

function CeldaTituloVehiculo({ vehiculo, ficha }: { vehiculo: Vehiculo; ficha: string }) {
  return (
    <>
      <a href={ficha} className="after:absolute after:inset-0 font-semibold text-carbon">
        {vehiculo.titulo}
      </a>
      <div className="dato text-tenue">{ETIQUETAS_ORIGEN[vehiculo.origen]}</div>
    </>
  )
}

function CeldasCondicionUsa({
  enciendeYAnda,
  tieneLlave,
}: {
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
}) {
  return (
    <>
      <td className="px-3 py-2 whitespace-nowrap">
        <BadgeCondicion
          valor={enciendeYAnda}
          etiquetaVerdadero="Enciende y anda"
          etiquetaFalso="No enciende"
        />
      </td>
      <td className="px-3 py-2 whitespace-nowrap">
        <BadgeCondicion
          valor={tieneLlave}
          etiquetaVerdadero="Con llave"
          etiquetaFalso="Sin llave"
        />
      </td>
    </>
  )
}

function CeldaCodigoTitulo({ codigoTitulo }: { codigoTitulo: string | null }) {
  if (!codigoTitulo) return <span className="dato text-tenue">—</span>
  return (
    <span
      className="etiqueta rounded-chico px-1.5 py-0.5"
      style={{ background: '#FDF7EE', color: 'var(--color-aviso)' }}
    >
      {codigoTitulo}
    </span>
  )
}

function FilaTabla({
  vehiculo,
  casillaComparar,
  ahoraMs,
  finDeHoyUtc,
}: {
  vehiculo: Vehiculo
  casillaComparar?: FabricaCasillaComparar
  ahoraMs: number
  finDeHoyUtc: string
}) {
  const ficha = `/vehiculos/${vehiculo.origen}/${vehiculo.slug}`
  const idComparacion = `${vehiculo.origen}:${vehiculo.slug}`

  return (
    <tr className="hover:bg-[#F6F9FC] relative h-16.5 border-t border-(--linea-2) transition-colors duration-120">
      {casillaComparar ? (
        <td className="px-3 py-2">{casillaComparar(idComparacion, vehiculo.titulo)}</td>
      ) : null}
      <td className="px-3 py-2">
        <CeldaFoto vehiculo={vehiculo} />
      </td>
      <td className="px-3 py-2">
        <CeldaTituloVehiculo vehiculo={vehiculo} ficha={ficha} />
      </td>
      <td className="dato px-3 py-2">{vehiculo.anio ?? <span className="text-tenue">—</span>}</td>
      <td className="dato px-3 py-2 text-right">
        {vehiculo.km != null ? (
          vehiculo.km.toLocaleString('es-BO')
        ) : (
          <span className="text-tenue">—</span>
        )}
      </td>
      <td className="dato px-3 py-2">
        {vehiculo.danoPrincipal ?? <span className="text-tenue">—</span>}
      </td>
      <td className="px-3 py-2">
        <CeldaCodigoTitulo codigoTitulo={vehiculo.codigoTitulo} />
      </td>
      {vehiculo.origen === 'usa' ? (
        <CeldasCondicionUsa
          enciendeYAnda={vehiculo.enciendeYAnda}
          tieneLlave={vehiculo.tieneLlave}
        />
      ) : (
        // China y oficina no tienen R&A ni llave (estructuralmente `null`):
        // en vez de dos guiones muestran su propio dato, igual que la
        // tarjeta — una sola celda con `colSpan`, no dos vacías.
        <td className="px-3 py-2" colSpan={2}>
          <ChipEstadoOrigen origen={vehiculo.origen} condicion={vehiculo.condicion} />
        </td>
      )}
      <td className="dato px-3 py-2">
        {vehiculo.ubicacion ?? <span className="text-tenue">—</span>}
      </td>
      <td className="dato px-3 py-2">
        <CeldaCierra
          finSubastaUtc={vehiculo.finSubastaUtc}
          origen={vehiculo.origen}
          ahoraMs={ahoraMs}
          finDeHoyUtc={finDeHoyUtc}
        />
      </td>
      <td className="px-3 py-2 text-right">
        <ReferenciaPrecioLote vehiculo={vehiculo} />
      </td>
      <td className="px-3 py-2 text-right">
        <AnclaPrecioLote vehiculo={vehiculo} />
      </td>
    </tr>
  )
}

/** Vista Tabla, default del catálogo y la más densa del sitio
 * (`design/direccion-de-arte.md`, `/vehiculos`). Vive en `features/` y no en
 * `secciones/` porque depende del estado de URL (orden) — el lint de capas
 * no deja que `secciones` importe `features`. `new Date()` en vez de
 * `Date.now()`: dispara `react-hooks/purity`, ver `rejilla-vehiculos.tsx` en
 * `secciones/catalogo/`. `casillaComparar` es opcional: `/a/[handle]` (que
 * nunca tuvo bandeja de comparación) no la pasa, y la columna entera
 * desaparece — `app/_composicion/vista-resultados.tsx` arma la fábrica una
 * sola vez para esta vista y para `RejillaVehiculos`. */
export function TablaVehiculos({ vehiculos, estado, basePath, casillaComparar }: Props) {
  const ahora = new Date()
  const ahoraMs = ahora.getTime()
  const finDeHoyUtc = finDeHoyEnLaPaz(ahora).toISOString()
  const columnas = columnasOrden(estado, basePath)

  return (
    <div
      tabIndex={0}
      aria-label="Tabla de vehículos, desplazable horizontalmente"
      className="rounded-(--radius-panel) border-(--linea) overflow-x-auto border"
    >
      <table className="w-full min-w-330 border-collapse">
        <EncabezadoTabla columnas={columnas} conComparador={casillaComparar != null} />
        <tbody>
          {vehiculos.map((vehiculo) => (
            <FilaTabla
              key={`${vehiculo.origen}-${vehiculo.id}`}
              vehiculo={vehiculo}
              casillaComparar={casillaComparar}
              ahoraMs={ahoraMs}
              finDeHoyUtc={finDeHoyUtc}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
