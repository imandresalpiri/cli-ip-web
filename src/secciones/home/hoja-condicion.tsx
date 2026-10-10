import Link from 'next/link'
import type { ReactNode } from 'react'
import { type CeldaHoja, hojaCondicion } from '@/entities/vehiculo/hoja-condicion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'

type Props = {
  /** El lote de la franja del reloj; sin subastas abiertas, el lote en stock. */
  vehiculo: Vehiculo
  /** `<SelloHoja>` ya compuesto en `app/`, que decide con qué "ahora" se calcula. */
  sello: ReactNode
  /** `<BotonContactar>` ligado al lote: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

const SIN_DATO = 'Sin dato'

/** El título nombra lo que la hoja muestra: «subasta» solo si el lote lo es. */
const TITULO_SUBASTA = 'Cada subasta, con su hoja'
const TITULO_STOCK = 'Cada lote, con su hoja'

/** Mismo fondo y mismo color que los badges de condición sobre papel
 * (`design/direccion-de-arte.md`, «Los tres badges de condición»). */
const MARCAS: Record<Exclude<CeldaHoja['tono'], 'texto'>, string> = {
  si: 'bg-[#E7F3ED] text-ok',
  no: 'bg-[#FBEAEC] text-rojo-oscuro',
  titulo: 'bg-[#FDF7EE] text-aviso',
}

function Celda({ celda }: { celda: CeldaHoja }) {
  return (
    <div className="border-(--linea) -mt-px border border-l-0 px-4 py-3.5">
      <dt className="remate-rotulo text-[0.65625rem] text-(--tenue)">{celda.etiqueta}</dt>
      <dd className="mt-1.5 text-[1.02rem] leading-snug font-semibold wrap-anywhere">
        {celda.valor == null ? (
          <span className="font-normal text-(--tenue)">{SIN_DATO}</span>
        ) : celda.tono === 'texto' ? (
          celda.valor
        ) : (
          <span
            className={`rounded-(--radius-chico) inline-block px-2 py-0.5 font-mono text-xs leading-[1.4] font-bold ${MARCAS[celda.tono]}`}
          >
            {celda.valor}
          </span>
        )}
      </dd>
    </div>
  )
}

/**
 * «Cada subasta, con su hoja» (o «Cada lote, con su hoja» si el lote es de
 * stock): la hoja de condición del lote del reloj, un documento de papel
 * sobre tinta con retícula. Los mismos campos en el mismo
 * lugar para todos los lotes de un origen (`hojaCondicion`); lo que falta dice
 * «Sin dato», nunca un guion.
 *
 * Sin subastas abiertas la hoja presenta el lote en stock, con sus propias
 * celdas y el sello verde. Todo es Server Component salvo el botón de
 * contacto, que llega ya compuesto.
 */
export function HojaCondicion({ vehiculo, sello, botonContacto }: Props) {
  const hoja = hojaCondicion(vehiculo)

  return (
    <section
      aria-labelledby="hoja-titulo"
      className="remate-reticula py-[clamp(48px,6vw,96px)] text-papel"
    >
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <div className="mb-[clamp(36px,4vw,52px)] flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id="hoja-titulo" className="remate-titulo-seccion">
            {vehiculo.origen === 'usa' ? TITULO_SUBASTA : TITULO_STOCK}
          </h2>
          <p className="remate-bloque text-(--sobre-tinta)">
            Los mismos campos en todos los lotes, en el mismo lugar.
          </p>
        </div>
        <article
          aria-labelledby="hoja-lote"
          className="remate-esquinas bg-papel text-carbon shadow-hoja mx-auto max-w-[1100px] rounded-[4px] p-[clamp(20px,3vw,40px)] min-[600px]:pt-16"
        >
          {sello}
          <header className="border-carbon flex flex-wrap justify-between gap-x-6 gap-y-2 border-b-2 pb-4">
            <div className="min-w-0">
              <p className="remate-rotulo text-xs text-(--tenue)">{hoja.contexto}</p>
              <h3 id="hoja-lote" className="remate-titulo-hoja mt-1">
                {vehiculo.titulo}
              </h3>
            </div>
            {hoja.meta ? <p className="remate-rotulo text-xs text-(--tenue)">{hoja.meta}</p> : null}
          </header>
          <dl className="border-(--linea) mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,158px),1fr))] border-l">
            {hoja.celdas.map((celda) => (
              <Celda key={celda.clave} celda={celda} />
            ))}
          </dl>
          <div className="mt-5.5 flex flex-wrap items-end justify-between gap-x-10 gap-y-4.5">
            {hoja.referencia ? (
              <p>
                <span className="remate-rotulo block text-[0.65625rem] text-(--tenue)">
                  {hoja.referencia.etiqueta}
                </span>
                <span className="remate-dato text-sm font-medium text-(--tenue)">
                  {hoja.referencia.valor}
                </span>
              </p>
            ) : null}
            <p className="min-[600px]:ml-auto">
              <span className="remate-rotulo block text-[0.65625rem] text-(--tenue)">
                Puesto en Bolivia
              </span>
              <span className="remate-precio-ancla block text-[clamp(1.3rem,6.2vw,1.7rem)] leading-[1.05] min-[600px]:text-[clamp(1.7rem,3.2vw,2.4rem)]">
                {hoja.precio}
              </span>
              {hoja.precioNota ? (
                <span className="mt-1 block text-(length:--paso--2) text-(--tenue)">
                  {hoja.precioNota}
                </span>
              ) : null}
            </p>
          </div>
          <div className="border-(--linea) mt-5.5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-5">
            {botonContacto}
            <Link
              href={`/vehiculos/${vehiculo.origen}/${vehiculo.slug}`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-tinta underline underline-offset-3 hover:text-tinta-oscura"
            >
              Ver la ficha completa
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}
