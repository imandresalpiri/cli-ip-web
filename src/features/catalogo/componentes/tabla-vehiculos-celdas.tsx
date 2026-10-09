import { Fragment, type ReactNode } from 'react'
import type { EstadoRemate } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { calcularBadgeCierre } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import { CondicionLote } from '@/shared/ui/condicion-lote'
import { ChipEstadoOrigen, ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { ReferenciaPrecioLote } from '@/shared/ui/precio-lote'

// Las cuatro celdas de la Tabla, una por columna
// (`design/arquitectura-informacion-catalogo.md`, C.3). Todas responden a
// container queries sobre la columna de resultados, no a la ventana: con el
// panel lateral de filtros presente o no, la misma tabla cae en el tramo
// que le toca (estrecho < 640, medio 640–859, amplio 860–1023, muy amplio
// ≥ 1024).

function segmentosMono(vehiculo: Vehiculo): string[] {
  return [
    ETIQUETAS_ORIGEN[vehiculo.origen],
    vehiculo.anio?.toString(),
    vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
  ].filter((segmento) => segmento != null)
}

/** Columna fija: casilla de comparar, miniatura (desde medio), título con el
 * enlace estirado sobre la celda y la línea mono origen · año · km — más la
 * transmisión desde muy amplio. */
export function CeldaVehiculo({
  vehiculo,
  ficha,
  casilla,
}: {
  vehiculo: Vehiculo
  ficha: string
  casilla: ReactNode
}) {
  const transmision = etiquetaTransmision(vehiculo.transmision)
  const segmentos = segmentosMono(vehiculo)

  return (
    <div className="flex items-center gap-2">
      {casilla ? <div className="-ml-1 shrink-0">{casilla}</div> : null}
      <div className="bg-papel-hondo rounded-(--radius-chico) relative hidden aspect-4/3 w-10 shrink-0 overflow-hidden @min-[640px]:block @min-[860px]:w-12 @min-[1024px]:w-16">
        {vehiculo.imagen ? (
          <img
            src={vehiculo.imagen}
            alt=""
            width={64}
            height={48}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <a
          href={ficha}
          className="after:absolute after:inset-0 line-clamp-2 font-semibold text-carbon"
        >
          {vehiculo.titulo}
        </a>
        {/* Cada segmento no se parte y el punto se queda al final del anterior:
            el renglón corta entre segmentos, nunca deja «·» al principio. */}
        <p className="dato text-tenue">
          {segmentos.map((segmento, posicion) => (
            <Fragment key={segmento}>
              <span className="whitespace-nowrap">
                {segmento}
                {posicion < segmentos.length - 1 ? ' ·' : ''}
              </span>{' '}
            </Fragment>
          ))}
          {transmision ? (
            <span className="hidden whitespace-nowrap @min-[1024px]:inline">· {transmision}</span>
          ) : null}
        </p>
      </div>
    </div>
  )
}

/** «Puesto en Bolivia»: la etiqueta la dice el encabezado de la columna, no
 * cada celda. El rango no se parte en dos renglones desde medio; en
 * estrecho puede partir tras el guion. */
export function CeldaPrecio({ vehiculo }: { vehiculo: Vehiculo }) {
  return (
    <div className="flex flex-col items-end">
      {/* `div` y no `p`: `p { text-wrap: pretty }` de `design/tokens.css` es una
          regla sin capa y le gana a `whitespace-nowrap`, que es de la capa de
          utilidades — con `p` el rango se parte aunque diga `nowrap`. */}
      <div className="text-(length:--paso-0) @min-[640px]:whitespace-nowrap @min-[1024px]:text-(length:--paso-1) font-bold tabular-nums">
        {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
      </div>
      <ReferenciaPrecioLote vehiculo={vehiculo} />
      {vehiculo.precioNota ? (
        <p className="mt-0.5 text-(length:--paso--2) text-(--tenue)">{vehiculo.precioNota}</p>
      ) : null}
    </div>
  )
}

/** Estado, según `estadoRemate()`: tiempo restante (rojo con punto que late
 * si cierra hoy, `--color-carbon` si no), «Sin fecha», «Cerrada», o el chip
 * de stock con su ciudad. */
export function CeldaEstado({
  vehiculo,
  estado,
  ahoraMs,
  cierraHoy,
}: {
  vehiculo: Vehiculo
  estado: EstadoRemate
  ahoraMs: number
  cierraHoy: boolean
}) {
  switch (estado) {
    case 'abierta': {
      const texto = calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)?.texto
      if (cierraHoy) {
        return (
          <span className="text-rojo flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] inline-block size-[7px] shrink-0 rounded-full"
            />
            {texto}
          </span>
        )
      }
      return <span className="text-carbon">{texto}</span>
    }
    case 'sin-fecha':
      return <span className="text-tenue">Sin fecha</span>
    case 'cerrada':
      return <span className="text-tenue">Cerrada</span>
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

/** Condición, la misma redacción que la Lista (`CondicionLote`), en la
 * disposición de columna de la Tabla. */
export function CeldaCondicion({ vehiculo }: { vehiculo: Vehiculo }) {
  return <CondicionLote vehiculo={vehiculo} disposicion="columna" />
}
