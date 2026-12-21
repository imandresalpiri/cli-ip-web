import Link from 'next/link'
import type { ReactNode } from 'react'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { promesaOrigen } from '@/shared/promesa-origen'
import type { EstadoRemate, OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgesCondicionUsa } from './badges-condicion-usa'
import { BadgeCierre } from './badge-cierre'
import { formatearPrecioUsd } from '@/shared/precio'
import { rutaFicha, type RutaFicha } from '@/shared/ruta-ficha'
import {
  ChipEstadoOrigen,
  ChipOrigenCompacto,
  COLOR_ORIGEN,
  ETIQUETAS_ORIGEN,
} from './origen-vehiculo'
import { type DatosPrecioLote, BloquePrecioLote, ReferenciaPrecioLote } from './precio-lote'

export type LoteVehiculo = DatosPrecioLote & {
  id: string
  slug: string
  origen: OrigenVehiculo
  titulo: string
  imagen: string | null
  condicion: string | null
  ubicacion: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  /** `estadoRemate()` de `entities/vehiculo/estado-remate.ts`: quien arma el
   * lote lo calcula, la tarjeta no recalcula por origen. */
  estado: EstadoRemate
  badge: BadgeCierreValor | null
  /** Solo la variante `compacta`: una línea de datos bajo el título («2023 ·
   * Automática»). Sin ella, la línea de contexto de siempre. */
  detalle?: string | null
}

/** Una sola línea de contexto bajo el título, según el estado del lote
 * (`design/arquitectura-informacion-catalogo.md`, C.5): `usa` dice su
 * condición — y «Sin fecha» o «Cerrada» cuando no hay cuenta regresiva, que
 * antes iban sueltos sobre la foto —, `china` su promesa de origen y
 * `oficina` nada: su ciudad ya está en el chip de la foto. El patio de la
 * subasta de EE. UU. no se pinta acá: va en Lista y en la ficha. */
function LineaContexto({ vehiculo }: { vehiculo: LoteVehiculo }) {
  if (vehiculo.origen === 'usa') {
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <BadgesCondicionUsa
          enciendeYAnda={vehiculo.enciendeYAnda}
          tieneLlave={vehiculo.tieneLlave}
        />
        {vehiculo.estado === 'sin-fecha' ? (
          <span className="etiqueta text-(--tenue)!">Sin fecha</span>
        ) : null}
        {vehiculo.estado === 'cerrada' ? (
          <span className="etiqueta text-(--tenue)!">Cerrada</span>
        ) : null}
      </div>
    )
  }

  const promesa = promesaOrigen(vehiculo.origen)
  return promesa ? (
    <p className="mt-1 font-mono text-(length:--paso--2) text-(--tenue)">{promesa}</p>
  ) : null
}

/** Medidas declaradas de la foto compacta (4:3): el navegador reserva su lugar
 * antes de que llegue, y el recorte lo decide `object-cover`. */
const FOTO_COMPACTA = { ancho: 320, alto: 240 } as const

/** La variante compacta, horizontal: la del inventario sin remate de la home
 * (`design/direccion-de-arte.md`, «Home»). Foto al 40 % con marcas de esquina,
 * y en el cuerpo un solo chip con el origen (`ChipOrigenCompacto`), el título,
 * una línea de datos y el precio a 1.2rem. No lleva badge de cierre ni
 * casilla de comparar. La foto es `lazy` y trae `width` y `height`: está lejos
 * de la primera pantalla y no compite con la del hero. */
function TarjetaCompacta({ vehiculo, ficha }: { vehiculo: LoteVehiculo; ficha: RutaFicha }) {
  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative flex h-full overflow-hidden border transition-shadow duration-160">
        <div
          data-zona="foto"
          className="remate-esquinas-foto bg-papel-hondo min-h-37.5 shrink-0 basis-2/5"
        >
          {vehiculo.imagen ? (
            <img
              src={vehiculo.imagen}
              alt={vehiculo.titulo}
              width={FOTO_COMPACTA.ancho}
              height={FOTO_COMPACTA.alto}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="etiqueta absolute inset-0 grid place-items-center text-(--tenue)!">
              Sin foto
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1 px-3.5 pt-3 pb-3.5">
          <span className="min-w-0">
            <ChipOrigenCompacto
              origen={vehiculo.origen}
              condicion={vehiculo.condicion}
              ubicacion={vehiculo.ubicacion}
            />
          </span>
          <Link
            href={ficha}
            className="after:absolute after:inset-0 line-clamp-2 text-[1.05rem] leading-tight font-bold text-carbon"
          >
            {vehiculo.titulo}
          </Link>
          {vehiculo.detalle ? (
            <p className="font-mono text-xs text-(--tenue)">{vehiculo.detalle}</p>
          ) : (
            <LineaContexto vehiculo={vehiculo} />
          )}
          <div className="border-(--linea-2) mt-auto border-t pt-2">
            <ReferenciaPrecioLote vehiculo={vehiculo} />
            <p className="etiqueta text-(--tenue)!">Puesto en Bolivia</p>
            {/* 1.2rem; bajo ~420 px de ventana cede hasta 1rem para que el rango
                entre en un renglón en el 60 % que le deja la foto. */}
            <div className="text-[clamp(1rem,4.6vw,1.2rem)] leading-tight font-bold tabular-nums">
              {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
            </div>
            {vehiculo.precioNota ? (
              <p className="mt-0.5 text-(length:--paso--2) text-(--tenue)">{vehiculo.precioNota}</p>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  )
}

/** La tarjeta de lote del sitio entero: la home (inventario sin remate, en
 * su variante `compacta`), «Lotes parecidos» de la ficha, la vista Rejilla de
 * `/vehiculos` y el inventario de `/a/[handle]` la reusan tal cual — el ancho
 * de la rejilla que la contiene es cosa del `<ul>` de quien la llama, no de la
 * tarjeta.
 *
 * Sobre la foto va solo lo que tiene placa: el origen (arriba a la
 * izquierda), el chip de estado (arriba a la derecha) y, abajo a la derecha,
 * el badge rojo de una subasta `abierta`. Ningún texto suelto en `--tenue`.
 *
 * `casillaComparar` es opcional y solo la pasa la vista Rejilla del
 * catálogo (`design/direccion-de-arte.md`, `/vehiculos`) — home y «Lotes
 * parecidos» no tienen comparador y no la reciben. La tarjeta entera sigue
 * siendo clicable con un enlace estirado (`after:absolute after:inset-0`)
 * en el título, no envolviendo toda la tarjeta: la casilla vive hermana del
 * título con `z-10`, nunca anidada dentro de su `<a>` — mismo patrón que ya
 * resolvió `features/catalogo/componentes/tabla-vehiculos.tsx`. Su área de
 * toque es de 44×44; el margen negativo la devuelve a la línea del título
 * sin agrandar la tarjeta.
 *
 * `variante` es `rejilla` (la de siempre) o `compacta`.
 *
 * `asesorHandle` la pasan quienes vienen de un perfil: el enlace a la ficha
 * recuerda a esa persona (`shared/ruta-ficha.ts`). */
export function TarjetaVehiculo({
  vehiculo,
  casillaComparar,
  variante = 'rejilla',
  asesorHandle,
}: {
  vehiculo: LoteVehiculo
  casillaComparar?: ReactNode
  variante?: 'rejilla' | 'compacta'
  asesorHandle?: string | undefined
}) {
  const ficha = rutaFicha(vehiculo.origen, vehiculo.slug, asesorHandle)

  if (variante === 'compacta') return <TarjetaCompacta vehiculo={vehiculo} ficha={ficha} />

  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative border p-3 transition-shadow duration-160">
        <div
          data-zona="foto"
          className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-full overflow-hidden"
        >
          {vehiculo.imagen ? (
            <img
              src={vehiculo.imagen}
              alt={vehiculo.titulo}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-x-2 top-2 flex items-center gap-1.5">
            <span
              className="etiqueta bg-papel/90 rounded-(--radius-chico) shrink-0 px-1.5 py-0.5"
              style={
                COLOR_ORIGEN[vehiculo.origen] ? { color: COLOR_ORIGEN[vehiculo.origen] } : undefined
              }
            >
              {ETIQUETAS_ORIGEN[vehiculo.origen]}
            </span>
            <span className="ml-auto min-w-0">
              <ChipEstadoOrigen
                origen={vehiculo.origen}
                condicion={vehiculo.condicion}
                ubicacion={vehiculo.ubicacion}
              />
            </span>
          </div>
          {vehiculo.estado === 'abierta' ? (
            <span className="absolute right-2 bottom-2">
              <BadgeCierre badge={vehiculo.badge} />
            </span>
          ) : null}
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <Link
            href={ficha}
            className="after:absolute after:inset-0 line-clamp-2 font-semibold text-carbon"
          >
            {vehiculo.titulo}
          </Link>
          {casillaComparar ? <span className="-my-3 -mr-3 shrink-0">{casillaComparar}</span> : null}
        </div>
        <LineaContexto vehiculo={vehiculo} />
        <div className="mt-2">
          <BloquePrecioLote vehiculo={vehiculo} />
        </div>
      </div>
    </li>
  )
}
