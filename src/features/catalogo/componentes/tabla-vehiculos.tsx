import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre, finDeHoyEnLaPaz } from '@/shared/fecha'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'
import { ChipEstadoOrigen, ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { AnclaPrecioLote, ReferenciaPrecioLote } from '@/shared/ui/precio-lote'
import { ColgroupTabla, columnasOrden, EncabezadoTabla } from './tabla-vehiculos-encabezado'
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
    <div className="bg-papel-hondo rounded-chico relative h-6 w-8 overflow-hidden">
      {vehiculo.imagen ? (
        <img
          src={vehiculo.imagen}
          alt={vehiculo.titulo}
          width={32}
          height={24}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
    </div>
  )
}

// Año y Km ya no tienen columna propia (`design/direccion-de-arte.md`,
// presupuesto de columnas de la Tabla): se funden en esta línea de ficha bajo
// el título, mismo `·` que ya usa `ListaVehiculos`. Se ordena por ellos igual,
// solo que desde el `<summary>` de `SelectorOrden`, no desde un encabezado.
function detalleFicha(vehiculo: Vehiculo): string {
  return [
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

function CeldaTituloVehiculo({ vehiculo, ficha }: { vehiculo: Vehiculo; ficha: string }) {
  const detalle = detalleFicha(vehiculo)
  return (
    <>
      <a
        href={ficha}
        className="after:absolute after:inset-0 line-clamp-2 font-semibold text-carbon"
      >
        {vehiculo.titulo}
      </a>
      <div className="dato text-tenue">{ETIQUETAS_ORIGEN[vehiculo.origen]}</div>
      {detalle ? <div className="dato text-tenue">{detalle}</div> : null}
    </>
  )
}

// R&A y Llave se funden en una sola celda, uno debajo del otro
// (`design/direccion-de-arte.md`): siguen en `whitespace-nowrap`, la columna
// es lo bastante ancha para el más largo de los dos sin partir palabra —
// `docs/ESTADO.md` ya documentó por qué envolver el texto acá no funciona.
function CeldaCondicionUsa({
  enciendeYAnda,
  tieneLlave,
}: {
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
}) {
  return (
    <div className="flex flex-col items-start gap-1 whitespace-nowrap">
      <BadgeCondicion
        valor={enciendeYAnda}
        etiquetaVerdadero="Enciende y anda"
        etiquetaFalso="No enciende"
      />
      <BadgeCondicion valor={tieneLlave} etiquetaVerdadero="Con llave" etiquetaFalso="Sin llave" />
    </div>
  )
}

// Daño y Título se funden en una sola celda de condición
// (`design/direccion-de-arte.md`).
function CeldaCondicion({
  danoPrincipal,
  codigoTitulo,
}: {
  danoPrincipal: string | null
  codigoTitulo: string | null
}) {
  return (
    <div className="dato flex w-full min-w-0 flex-col items-start gap-1">
      <span className="block w-full min-w-0 truncate" title={danoPrincipal ?? undefined}>
        {danoPrincipal ?? <span className="text-tenue">—</span>}
      </span>
      {codigoTitulo ? (
        <span
          className="etiqueta rounded-chico px-1.5 py-0.5"
          style={{ background: '#FDF7EE', color: 'var(--color-aviso)' }}
        >
          {codigoTitulo}
        </span>
      ) : null}
    </div>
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
        <td className="px-2 py-2">{casillaComparar(idComparacion, vehiculo.titulo)}</td>
      ) : null}
      <td className="px-2 py-2">
        <CeldaFoto vehiculo={vehiculo} />
      </td>
      <td className="px-3 py-2">
        <CeldaTituloVehiculo vehiculo={vehiculo} ficha={ficha} />
      </td>
      <td className="px-2 py-2">
        <CeldaCondicion
          danoPrincipal={vehiculo.danoPrincipal}
          codigoTitulo={vehiculo.codigoTitulo}
        />
      </td>
      <td className="px-3 py-2">
        {vehiculo.origen === 'usa' ? (
          <CeldaCondicionUsa
            enciendeYAnda={vehiculo.enciendeYAnda}
            tieneLlave={vehiculo.tieneLlave}
          />
        ) : (
          // China y oficina no tienen R&A ni llave (estructuralmente `null`):
          // en vez de dos guiones muestran su propio dato, igual que la
          // tarjeta.
          <ChipEstadoOrigen
            origen={vehiculo.origen}
            condicion={vehiculo.condicion}
            ubicacion={vehiculo.ubicacion}
          />
        )}
      </td>
      <td className="dato px-2 py-2">
        <CeldaCierra
          finSubastaUtc={vehiculo.finSubastaUtc}
          origen={vehiculo.origen}
          ahoraMs={ahoraMs}
          finDeHoyUtc={finDeHoyUtc}
        />
      </td>
      <td className="px-2 py-2 text-right">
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
 * sola vez para esta vista y para `RejillaVehiculos`. Presupuesto de columnas
 * (ancho fijo por `ColgroupTabla`, `table-fixed`) en
 * `design/direccion-de-arte.md`. */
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
      <table className="w-full min-w-215 table-fixed border-collapse">
        <ColgroupTabla conComparador={casillaComparar != null} />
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
