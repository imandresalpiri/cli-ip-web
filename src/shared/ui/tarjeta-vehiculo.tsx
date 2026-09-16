import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import { formatearMontoUsd, formatearPrecioUsd } from '@/shared/precio'
import { promesaOrigen } from '@/shared/promesa-origen'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCierre } from './badge-cierre'
import { BadgeCondicion } from './badge-condicion'

// Copy de esta tarjeta, no contrato de dominio — se duplica a propósito en
// vez de importarse de `secciones/home/etiquetas-origen.ts` (el lint de
// capas no permite que `secciones` se importen entre sí).
const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}

// Cada origen tiene su color (`design/direccion-de-arte.md`, «La tarjeta de
// lote»). Inline, no clase de Tailwind: `.etiqueta` fija su `color` fuera de
// cualquier `@layer` y le gana a cualquier utilidad que no lleve `!`
// (`docs/DECISIONES.md`, 2026-09-10) — un `style` siempre gana, sin pelearse
// con capas. `usa` es el default de `.etiqueta`, no necesita entrada acá.
const COLOR_ORIGEN: Partial<Record<OrigenVehiculo, string>> = {
  china: 'var(--color-violeta)',
  oficina: 'var(--color-ok)',
}

export type LoteVehiculo = {
  id: string
  slug: string
  origen: OrigenVehiculo
  titulo: string
  imagen: string | null
  precioUsd: number | null
  precioNota: string | null
  compraInmediataUsd: number | null
  valorMercadoUsaUsd: number | null
  condicion: string | null
  ubicacion: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  badge: BadgeCierreValor | null
}

/** El chip que ocupa la esquina de la foto donde antes iban, sin sentido,
 * los badges de condición de `china`/`oficina` (siempre `null` ahí): «0 km»
 * cuando `condicion === 'new'`, «Disponible» siempre en oficina, nada en
 * `usa` (sus dos badges de condición reales van debajo del título). */
function ChipEstadoOrigen({ vehiculo }: { vehiculo: LoteVehiculo }) {
  if (vehiculo.origen === 'oficina') {
    return (
      <span
        className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#E7F3ED', color: 'var(--color-ok)' }}
      >
        Disponible
      </span>
    )
  }

  if (vehiculo.origen === 'china' && vehiculo.condicion === 'new') {
    return (
      <span
        className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#F1ECFB', color: 'var(--color-violeta)' }}
      >
        0 km
      </span>
    )
  }

  return null
}

/** El pie de la tarjeta: hasta dos renglones de referencia (datos de la
 * subasta, etiquetados como tales) y el ancla — lo que cuesta puesto en
 * Bolivia, o «Consultar precio» sin `precioUsd`. Nunca `.etiqueta`/`.dato`
 * sin `!` para el color: se arma con utilidades sueltas para no depender del
 * orden de capas (`docs/DECISIONES.md`, 2026-09-16). */
function BloquePrecioLote({ vehiculo }: { vehiculo: LoteVehiculo }) {
  const referencias: { etiqueta: string; valor: number }[] = []
  if (vehiculo.valorMercadoUsaUsd != null) {
    referencias.push({
      etiqueta: 'Valor de mercado en EE. UU.',
      valor: vehiculo.valorMercadoUsaUsd,
    })
  }
  if (vehiculo.compraInmediataUsd != null) {
    referencias.push({
      etiqueta: 'Compra inmediata en subasta',
      valor: vehiculo.compraInmediataUsd,
    })
  }

  return (
    <div className="mt-2">
      {referencias.map((referencia) => (
        <p
          key={referencia.etiqueta}
          className="font-mono text-(length:--paso--2) tabular-nums text-(--tenue)"
        >
          {referencia.etiqueta} {formatearMontoUsd(referencia.valor)}
        </p>
      ))}
      <p className="etiqueta text-(--tenue)! mt-1">Puesto en Bolivia</p>
      <p className="text-(length:--paso-1) font-bold tabular-nums">
        {formatearPrecioUsd(vehiculo.precioUsd)}
      </p>
      {vehiculo.precioNota ? (
        <p className="mt-0.5 text-(length:--paso--2) text-(--tenue)">{vehiculo.precioNota}</p>
      ) : null}
    </div>
  )
}

/** La tarjeta de lote del sitio entero: home (lotes destacados), «Lotes
 * parecidos» de la ficha, la vista Rejilla de `/vehiculos` y el inventario
 * de `/a/[handle]` la reusan tal cual — el ancho de la rejilla que la
 * contiene es cosa del `<ul>` de quien la llama, no de la tarjeta.
 *
 * `casillaComparar` es opcional y solo la pasa la vista Rejilla del
 * catálogo (`design/direccion-de-arte.md`, `/vehiculos`) — home y «Lotes
 * parecidos» no tienen comparador y no la reciben. La tarjeta entera sigue
 * siendo clicable con un enlace estirado (`after:absolute after:inset-0`)
 * en el título, no envolviendo toda la tarjeta: la casilla vive hermana del
 * título con `z-10`, nunca anidada dentro de su `<a>` — mismo patrón que ya
 * resolvió `features/catalogo/componentes/tabla-vehiculos.tsx`. */
export function TarjetaVehiculo({
  vehiculo,
  casillaComparar,
}: {
  vehiculo: LoteVehiculo
  casillaComparar?: ReactNode
}) {
  const promesa = promesaOrigen(vehiculo.origen)

  return (
    <li>
      <div className="border-(--linea) hover:shadow-(--shadow-alzada) rounded-(--radius-panel) relative border p-3 transition-shadow duration-160">
        <div className="bg-papel-hondo rounded-(--radius) relative aspect-4/3 w-full overflow-hidden">
          {vehiculo.imagen ? (
            <Image
              src={vehiculo.imagen}
              alt={vehiculo.titulo}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          ) : null}
          <div className="absolute inset-x-2 top-2 flex items-center gap-1.5">
            <span
              className="etiqueta bg-papel/90 rounded-(--radius-chico) px-1.5 py-0.5"
              style={
                COLOR_ORIGEN[vehiculo.origen] ? { color: COLOR_ORIGEN[vehiculo.origen] } : undefined
              }
            >
              {ETIQUETAS_ORIGEN[vehiculo.origen]}
            </span>
            <span className="ml-auto">
              <ChipEstadoOrigen vehiculo={vehiculo} />
            </span>
          </div>
          <span className="absolute right-2 bottom-2">
            <BadgeCierre badge={vehiculo.badge} />
          </span>
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <Link
            href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
            className="after:absolute after:inset-0 font-semibold text-carbon"
          >
            {vehiculo.titulo}
          </Link>
          {casillaComparar}
        </div>
        {vehiculo.origen === 'usa' ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <BadgeCondicion
              valor={vehiculo.enciendeYAnda}
              etiquetaVerdadero="Enciende y anda"
              etiquetaFalso="No enciende"
            />
            <BadgeCondicion
              valor={vehiculo.tieneLlave}
              etiquetaVerdadero="Con llave"
              etiquetaFalso="Sin llave"
            />
          </div>
        ) : null}
        {(vehiculo.ubicacion ?? promesa) ? (
          <p className="mt-1 font-mono text-(length:--paso--2) text-(--tenue)">
            {vehiculo.ubicacion ?? promesa}
          </p>
        ) : null}
        <BloquePrecioLote vehiculo={vehiculo} />
      </div>
    </li>
  )
}
