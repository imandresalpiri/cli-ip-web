import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import type { GrupoVehiculos } from '@/entities/vehiculo/agrupar-por-remate'
import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { etiquetaCombustible, etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { calcularBadgeCierre } from '@/shared/fecha'
import { rutaFicha } from '@/shared/ruta-ficha'
import { BadgeCierre } from '@/shared/ui/badge-cierre'
import { CondicionLote } from '@/shared/ui/condicion-lote'
import { ChipEstadoOrigen, COLOR_ORIGEN, ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { BloquePrecioLote } from '@/shared/ui/precio-lote'
import { SeccionGrupo } from './seccion-grupo'

type Props = {
  /** La página ya repartida por `agruparSegunOrden`: con más de un grupo cada
   * uno lleva su encabezado, con uno solo no hay ninguno. */
  grupos: GrupoVehiculos<Vehiculo>[]
  /** Fábrica de la casilla de comparar, una por lote — mismo contrato que
   * `RejillaVehiculos`: `secciones` no puede importar `features`, así que
   * quien arma el enlace es `app/_composicion/vista-resultados.tsx`. Sin
   * ella (`/a/[handle]`, que no tiene bandeja de comparación) la fila no
   * lleva casilla. */
  casillaComparar?: (idComparacion: string, etiqueta: string) => ReactNode
  /** Solo en `/a/<handle>`: los enlaces a las fichas lo llevan. */
  asesorHandle?: string | undefined
}

/** Línea 3 del orden de lectura: año · km · transmisión · combustible, y el
 * patio de la subasta de EE. UU. cuando el lote es de subasta — el dato que
 * solo Lista y ficha muestran (`docs/DECISIONES.md`, 2026-10-09). Cada
 * segmento va entero en su renglón y el punto se queda al final del
 * anterior. */
function segmentosMono(vehiculo: Vehiculo): string[] {
  return [
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
    etiquetaTransmision(vehiculo.transmision),
    etiquetaCombustible(vehiculo.combustible),
    vehiculo.origen === 'usa' ? vehiculo.ubicacion : null,
  ].filter((segmento): segmento is string => segmento != null)
}

function EstadoLote({ vehiculo, ahoraMs }: { vehiculo: Vehiculo; ahoraMs: number }) {
  switch (estadoRemate(vehiculo, ahoraMs)) {
    case 'abierta':
      return (
        <BadgeCierre
          badge={calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)}
        />
      )
    case 'sin-fecha':
      return <span className="etiqueta text-(--tenue)!">Sin fecha</span>
    case 'cerrada':
      return <span className="etiqueta text-(--tenue)!">Cerrada</span>
    case 'stock-oficina':
    case 'stock-china':
      return (
        <ChipEstadoOrigen
          origen={vehiculo.origen}
          condicion={vehiculo.condicion}
          ubicacion={vehiculo.ubicacion}
        />
      )
  }
}

function FilaLista({
  vehiculo,
  ahoraMs,
  casilla,
  asesorHandle,
}: {
  vehiculo: Vehiculo
  ahoraMs: number
  casilla: ReactNode
  asesorHandle: string | undefined
}) {
  const segmentos = segmentosMono(vehiculo)

  return (
    <li className="relative hover:bg-[#F6F9FC] transition-colors duration-120">
      <div className="lote-lista">
        <div className="lote-foto bg-papel-hondo rounded-(--radius) relative overflow-hidden">
          {vehiculo.imagen ? (
            <img
              src={vehiculo.imagen}
              alt=""
              width={200}
              height={150}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div className="lote-cabecera">
          <span
            className="lote-origen etiqueta"
            style={
              COLOR_ORIGEN[vehiculo.origen] ? { color: COLOR_ORIGEN[vehiculo.origen] } : undefined
            }
          >
            {ETIQUETAS_ORIGEN[vehiculo.origen]}
          </span>
          <span className="lote-estado">
            <EstadoLote vehiculo={vehiculo} ahoraMs={ahoraMs} />
          </span>
        </div>
        <Link
          href={rutaFicha(vehiculo.origen, vehiculo.slug, asesorHandle)}
          className="lote-titulo after:absolute after:inset-0 line-clamp-2 font-semibold text-carbon"
        >
          {vehiculo.titulo}
        </Link>
        <p className="lote-mono dato text-(--tenue)">
          {segmentos.map((segmento, posicion) => (
            <Fragment key={segmento}>
              <span className="whitespace-nowrap">
                {segmento}
                {posicion < segmentos.length - 1 ? ' ·' : ''}
              </span>{' '}
            </Fragment>
          ))}
        </p>
        <div className="lote-condicion">
          <CondicionLote vehiculo={vehiculo} disposicion="linea" />
        </div>
        <div className="lote-precio">
          <BloquePrecioLote vehiculo={vehiculo} compacto />
        </div>
        {casilla ? <div className="lote-casilla">{casilla}</div> : null}
      </div>
    </li>
  )
}

/** Vista Lista: para leer cada lote con su condición completa antes de abrir
 * la ficha, sobre todo en el teléfono (`design/arquitectura-informacion-
 * catalogo.md`, B y C.4). Muestra **más** datos por lote que la Rejilla en
 * cualquier ancho: transmisión, combustible, condición completa y el patio
 * de la subasta.
 *
 * Un enlace estirado en el título cubre la fila, y la casilla de comparar es
 * hermana de ese enlace, nunca anidada dentro (`<a>` dentro de `<a>` es HTML
 * inválido; antes la fila entera era un `<Link>`). La disposición — cuatro
 * tramos según el ancho del contenedor de resultados, no de la ventana —
 * vive en `.lote-lista` de `globals.css`. `new Date()` directo en vez de
 * `Date.now()`: ver la nota de `rejilla-vehiculos.tsx`. */
export function ListaVehiculos({ grupos, casillaComparar, asesorHandle }: Props) {
  const ahoraMs = new Date().getTime()
  const conEncabezados = grupos.length > 1

  return (
    <div className="@container flex flex-col gap-8">
      {grupos.map((grupo) => (
        <SeccionGrupo
          key={grupo.clave}
          clave={grupo.clave}
          conteo={grupo.vehiculos.length}
          conEncabezado={conEncabezados}
        >
          <ul className="border-(--linea) divide-y divide-(--linea-2) rounded-(--radius-panel) overflow-hidden border">
            {grupo.vehiculos.map((vehiculo) => (
              <FilaLista
                key={`${vehiculo.origen}-${vehiculo.id}`}
                vehiculo={vehiculo}
                ahoraMs={ahoraMs}
                casilla={casillaComparar?.(`${vehiculo.origen}:${vehiculo.slug}`, vehiculo.titulo)}
                asesorHandle={asesorHandle}
              />
            ))}
          </ul>
        </SeccionGrupo>
      ))}
    </div>
  )
}
