import Link from 'next/link'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'

type Props = {
  /** Las tarjetas, ya cortadas y en orden. Vacío: la sección no se renderiza. */
  lotes: LoteVehiculo[]
  /** Todo el inventario sin remate, no solo las tarjetas. */
  total: number
  deChina: number
  enOficina: number
}

function plural(n: number, uno: string, varios: string): string {
  return `${n.toString()} ${n === 1 ? uno : varios}`
}

/** El título dice lo que hay: no promete unidades en oficina si solo hay
 * catálogo, ni al revés. */
function titulo({ deChina, enOficina }: Pick<Props, 'deChina' | 'enOficina'>): string {
  if (deChina > 0 && enOficina > 0) return 'Listos en oficina y a pedido de China'
  return enOficina > 0 ? 'Listos en oficina' : 'A pedido de China'
}

/** «18 lotes · 4 de China · 14 en oficina». Con un solo origen el reparto no
 * agrega nada (el título ya lo dice) y queda solo el total. */
function conteo({ total, deChina, enOficina }: Omit<Props, 'lotes'>): string {
  const lotes = plural(total, 'lote', 'lotes')
  if (deChina === 0 || enOficina === 0) return lotes
  return `${lotes} · ${deChina.toString()} de China · ${enOficina.toString()} en oficina`
}

/**
 * «Inventario de hoy · sin remate»: las unidades en oficina y de catálogo
 * China, sobre papel y después de las subastas. Título más chico que los de
 * las secciones de subasta, a propósito, y tarjetas compactas horizontales en
 * rejilla `minmax(340px, 1fr)`. Sin casilla de comparar: eso es del catálogo.
 *
 * Sin lotes no se renderiza (subastas abiertas y nada en stock). La clase
 * `inventario-sin-remate` (`globals.css`) hace que el navegador no la dibuje
 * ni pida sus fotos hasta que se acerca a la ventana.
 */
export function InventarioSinRemate({ lotes, total, deChina, enOficina }: Props) {
  if (lotes.length === 0) return null

  return (
    <section
      aria-labelledby="inventario-titulo"
      className="inventario-sin-remate bg-papel py-[clamp(40px,5vw,72px)]"
    >
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="remate-rotulo text-(--tenue)">Inventario de hoy · sin remate</p>
            <h2
              id="inventario-titulo"
              className="mt-1.5 text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[1.15] font-bold tracking-[-0.01em]"
            >
              {titulo({ deChina, enOficina })}
            </h2>
          </div>
          <p className="remate-dato text-(--tenue)">{conteo({ total, deChina, enOficina })}</p>
        </div>
        <ul className="mt-5.5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-4">
          {lotes.map((lote) => (
            <TarjetaVehiculo
              key={`${lote.origen}-${lote.id}`}
              vehiculo={lote}
              variante="compacta"
            />
          ))}
        </ul>
        <p className="mt-5">
          <Link
            href="/vehiculos"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-tinta underline underline-offset-3 hover:text-tinta-oscura"
          >
            Ver todo el inventario
          </Link>
        </p>
      </div>
    </section>
  )
}
