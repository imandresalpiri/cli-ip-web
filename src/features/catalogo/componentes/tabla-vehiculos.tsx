import type { ReactNode } from 'react'
import { type GrupoVehiculos, tituloGrupo } from '@/entities/vehiculo/agrupar-por-remate'
import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { finDeHoyEnLaPaz } from '@/shared/fecha'
import { rutaFicha } from '@/shared/ruta-ficha'
import { EtiquetaGrupoRemate } from '@/shared/ui/etiqueta-grupo-remate'
import { ETIQUETAS_ORDEN } from './selector-orden'
import { CeldaCondicion, CeldaEstado, CeldaPrecio, CeldaVehiculo } from './tabla-vehiculos-celdas'
import { ColgroupTabla, columnasOrden, EncabezadoTabla } from './tabla-vehiculos-encabezado'
import { type EstadoUrlCatalogo } from '../esquemas/filtros'

type FabricaCasillaComparar = (idComparacion: string, etiqueta: string) => ReactNode

type Props = {
  /** La página ya repartida por `agruparSegunOrden`: con más de un grupo cada
   * uno es un `<tbody>` con su fila `rowgroup`, con uno solo no hay ninguna. */
  grupos: GrupoVehiculos<Vehiculo>[]
  estado: EstadoUrlCatalogo
  basePath: string
  /** Total de páginas del resultado, para el título accesible de la tabla. */
  totalPaginas?: number
  /** Sin esto (el perfil del asesor, que nunca tuvo bandeja de comparación),
   * la casilla desaparece de la celda de Vehículo, no solo se vacía — mismo
   * contrato opcional que ya usa `RejillaVehiculos` (`docs/DECISIONES.md`,
   * 2026-09-16). */
  casillaComparar?: FabricaCasillaComparar
  /** Solo en `/a/<handle>`: los enlaces a las fichas lo llevan. */
  asesorHandle?: string | undefined
}

const ID_TITULO = 'titulo-tabla-vehiculos'

function FilaTabla({
  vehiculo,
  casillaComparar,
  ahoraMs,
  finDeHoyUtc,
  asesorHandle,
}: {
  vehiculo: Vehiculo
  casillaComparar?: FabricaCasillaComparar
  ahoraMs: number
  finDeHoyUtc: string
  asesorHandle: string | undefined
}) {
  const ficha = rutaFicha(vehiculo.origen, vehiculo.slug, asesorHandle)
  const idComparacion = `${vehiculo.origen}:${vehiculo.slug}`
  const estado = estadoRemate(vehiculo, ahoraMs)
  const cierraHoy =
    estado === 'abierta' && vehiculo.finSubastaUtc != null && vehiculo.finSubastaUtc <= finDeHoyUtc

  return (
    <tr className="group hover:bg-[#F6F9FC] relative h-16 border-t border-(--linea-2) transition-colors duration-120">
      <th
        scope="row"
        className="bg-papel group-hover:bg-[#F6F9FC] sticky left-0 z-10 px-3 py-2 text-left align-middle font-normal transition-colors duration-120"
      >
        <CeldaVehiculo
          vehiculo={vehiculo}
          ficha={ficha}
          casilla={casillaComparar?.(idComparacion, vehiculo.titulo)}
        />
      </th>
      <td className="px-2 py-2 text-right align-middle">
        <CeldaPrecio vehiculo={vehiculo} />
      </td>
      <td className="dato px-3 py-2 align-middle">
        <CeldaEstado vehiculo={vehiculo} estado={estado} ahoraMs={ahoraMs} cierraHoy={cierraHoy} />
      </td>
      <td className="px-3 py-2 align-middle">
        <CeldaCondicion vehiculo={vehiculo} />
      </td>
    </tr>
  )
}

/** Vista Tabla: para escanear y comparar números en columna
 * (`design/arquitectura-informacion-catalogo.md`, B y C.3). Cuatro columnas
 * en el mismo orden a todo ancho — Vehículo (fija a la izquierda), «Puesto en
 * Bolivia», Estado y Condición — de modo que cuando la tabla se desplaza lo
 * que queda detrás del scroll es el detalle, nunca el precio. Vive en
 * `features/` y no en `secciones/` porque depende del estado de URL (orden);
 * el lint de capas no deja que `secciones` importe `features`.
 *
 * El `@container` envuelve al contenedor con scroll en vez de ser el mismo
 * elemento: una container query no puede dar estilo a su propio contenedor, y
 * desde amplio el scroll pasa a `overflow: visible` para que el `thead` se
 * ancle a la ventana y no al contenedor.
 *
 * `new Date()` en vez de `Date.now()`: dispara `react-hooks/purity`, ver
 * `rejilla-vehiculos.tsx` en `secciones/catalogo/`. */
export function TablaVehiculos({
  grupos,
  estado,
  basePath,
  totalPaginas,
  casillaComparar,
  asesorHandle,
}: Props) {
  const ahora = new Date()
  const ahoraMs = ahora.getTime()
  const finDeHoyUtc = finDeHoyEnLaPaz(ahora).toISOString()
  const columnas = columnasOrden(estado, basePath)
  const pagina = totalPaginas
    ? `página ${estado.pagina.toString()} de ${totalPaginas.toString()}`
    : `página ${estado.pagina.toString()}`

  return (
    <div className="@container">
      <div
        role="region"
        aria-labelledby={ID_TITULO}
        tabIndex={0}
        className="sombra-scroll-x rounded-(--radius-panel) border-(--linea) overflow-x-auto border @min-[860px]:overflow-visible"
      >
        <table className="w-full min-w-149 table-fixed border-collapse @min-[640px]:min-w-184 @min-[860px]:min-w-0">
          <caption id={ID_TITULO} className="sr-only">
            Vehículos, {pagina}, ordenados por {ETIQUETAS_ORDEN[estado.orden].toLowerCase()}
          </caption>
          <ColgroupTabla />
          <EncabezadoTabla columnas={columnas} />
          {grupos.map((grupo) => {
            const titulo = grupos.length > 1 ? tituloGrupo(grupo.clave) : null
            return (
              <tbody key={grupo.clave}>
                {titulo ? (
                  <tr>
                    <th
                      scope="rowgroup"
                      colSpan={4}
                      className="bg-papel-hondo border-t border-(--linea-2) px-3 py-2 text-left font-normal"
                    >
                      <EtiquetaGrupoRemate
                        titulo={titulo}
                        conteo={grupo.vehiculos.length}
                        vivo={grupo.clave === 'subastas-abiertas'}
                      />
                    </th>
                  </tr>
                ) : null}
                {grupo.vehiculos.map((vehiculo) => (
                  <FilaTabla
                    key={`${vehiculo.origen}-${vehiculo.id}`}
                    vehiculo={vehiculo}
                    casillaComparar={casillaComparar}
                    ahoraMs={ahoraMs}
                    finDeHoyUtc={finDeHoyUtc}
                    asesorHandle={asesorHandle}
                  />
                ))}
              </tbody>
            )
          })}
        </table>
      </div>
    </div>
  )
}
