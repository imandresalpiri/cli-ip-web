import Link from 'next/link'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { formatearPrecioUsd } from '@/shared/precio'
import { promesaOrigen } from '@/shared/promesa-origen'
import { ETIQUETAS_ORIGEN } from './etiquetas-origen'
import { RelojFranja } from './reloj-franja'

type Props = {
  /** Las próximas subastas abiertas, por cierre ascendente (hasta tres). */
  cierres: Vehiculo[]
  /** El lote en stock: la franja entera sin subastas, y el respaldo del reloj. */
  enStock: Vehiculo | null
  ahoraMs: number
}

const FILA =
  'px-margen mx-auto flex max-w-(--ancho-max) flex-wrap items-center gap-x-[clamp(20px,3vw,44px)] gap-y-4.5 py-[clamp(16px,2vw,24px)] max-[599px]:gap-y-3 max-[599px]:py-3'

function unir(partes: (string | null | undefined)[]): string {
  return partes.filter((parte) => parte != null && parte.trim() !== '').join(' · ')
}

function Lote({ vehiculo, antetitulo }: { vehiculo: Vehiculo; antetitulo: React.ReactNode }) {
  const detalle =
    vehiculo.origen === 'usa'
      ? unir([
          vehiculo.danoPrincipal,
          vehiculo.codigoTitulo ? `Título ${vehiculo.codigoTitulo.toLowerCase()}` : null,
          vehiculo.ubicacion,
        ])
      : unir([
          vehiculo.anio?.toString(),
          etiquetaTransmision(vehiculo.transmision)?.toLowerCase(),
          vehiculo.ubicacion,
        ])

  return (
    <div className="min-w-0 shrink grow basis-50">
      <p className="remate-rotulo flex items-center gap-2.25 text-[rgba(251,252,253,.62)]">
        {antetitulo}
      </p>
      <h2 className="mt-1.5 text-[clamp(1.05rem,1.6vw,1.3rem)] leading-tight font-bold">
        {vehiculo.titulo}
      </h2>
      {detalle ? <p className="remate-dato mt-1 text-(--sobre-tinta)">{detalle}</p> : null}
    </div>
  )
}

/** Junto al reloj el precio parte en dos renglones (base de 220 px): es lo que
 * deja a lote, reloj y precio en una sola fila desde ~1110 px de ventana. Sin
 * reloj sobra lugar y va entero en su ancho natural. */
function Precio({ vehiculo, junto }: { vehiculo: Vehiculo; junto: 'reloj' | 'stock' }) {
  return (
    <div
      className={`grid shrink grow-0 justify-items-start gap-1 ${junto === 'reloj' ? 'basis-auto min-[1110px]:basis-55' : 'basis-auto'}`}
    >
      <span className="remate-rotulo text-[rgba(251,252,253,.62)]">Puesto en Bolivia</span>
      <strong className="remate-precio-ancla text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.05]">
        {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
      </strong>
      <Link
        href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-papel underline underline-offset-3"
      >
        Ver la ficha del lote
      </Link>
    </div>
  )
}

/** La franja sin reloj: un lote en stock. «Listo para entregar» solo es
 * cierto de una unidad en oficina; una de China dice su promesa de origen.
 *
 * `conFoto` es `false` cuando esta franja viaja solo como respaldo del reloj:
 * React precarga todo `<img>` que renderiza el servidor, aunque no llegue al
 * DOM, y esa foto (83 KB en la base demo) le quitaba ancho de banda a la del
 * hero: 410 ms de LCP en móvil. */
function FranjaStock({ vehiculo, conFoto }: { vehiculo: Vehiculo; conFoto: boolean }) {
  const estado =
    vehiculo.origen === 'oficina' ? 'Listo para entregar' : promesaOrigen(vehiculo.origen)

  return (
    <div className={FILA} data-franja-modo="stock">
      {conFoto && vehiculo.imagen ? (
        <img
          src={vehiculo.imagen}
          alt=""
          width={224}
          height={168}
          decoding="async"
          className="bg-noche rounded-(--radius) hidden aspect-4/3 w-28 shrink-0 object-cover min-[760px]:block"
        />
      ) : null}
      <Lote
        vehiculo={vehiculo}
        antetitulo={
          <>
            {estado ? <span className="text-(--ok-sobre-noche)">{estado}</span> : null}
            <span>
              {estado ? '· ' : null}
              {ETIQUETAS_ORIGEN[vehiculo.origen]}
            </span>
          </>
        }
      />
      <Precio vehiculo={vehiculo} junto="stock" />
    </div>
  )
}

/**
 * La franja de la primera pantalla, en noche media, bajo el hero.
 *
 * - **Con subastas abiertas:** el lote que cierra primero, el reloj de tablero
 *   partido, «Puesto en Bolivia» y el enlace a su ficha. El contenido de cada
 *   cierre sale ya escrito de acá; el reloj (cliente) solo elige cuál mostrar.
 * - **Sin subastas abiertas** (o cuando las que había vencen con la página
 *   cacheada): un lote en stock, sin reloj. Nunca un reloj en cero.
 *
 * Sin subastas ni stock la franja queda vacía y no se ve (`empty:hidden`).
 */
export function FranjaReloj({ cierres, enStock, ahoraMs }: Props) {
  const conFecha = cierres.filter((vehiculo) => vehiculo.finSubastaUtc != null)
  const stock = enStock ? <FranjaStock vehiculo={enStock} conFoto={conFecha.length === 0} /> : null

  return (
    <div data-franja className="bg-noche-media border-noche-borde border-y text-papel empty:hidden">
      {conFecha.length > 0 ? (
        <RelojFranja
          ahoraMs={ahoraMs}
          sinCierres={stock}
          cierres={conFecha.map((vehiculo) => ({
            finMs: new Date(vehiculo.finSubastaUtc ?? '').getTime(),
            lote: (
              <Lote
                vehiculo={vehiculo}
                antetitulo={
                  <>
                    <span
                      aria-hidden="true"
                      className="bg-rojo-claro motion-safe:animate-[latir_1.9s_infinite] inline-block size-2 shrink-0 rounded-full"
                    />
                    Próximo cierre · {ETIQUETAS_ORIGEN[vehiculo.origen]}
                  </>
                }
              />
            ),
            precio: <Precio vehiculo={vehiculo} junto="reloj" />,
          }))}
        />
      ) : (
        stock
      )}
    </div>
  )
}
