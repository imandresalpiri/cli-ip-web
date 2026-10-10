import Link from 'next/link'
import type { FilaTablero, TableroSubastas as Tablero } from '@/entities/vehiculo/tablero-subastas'

const SIN_DATO = 'Sin dato'

function plural(n: number, uno: string, varios: string): string {
  return `${n.toString()} ${n === 1 ? uno : varios}`
}

/** «5 lotes · 2 cierran hoy · hora de La Paz». Sin cierres hoy, la parte del
 * medio se calla, igual que en el conteo del hero. */
function lineaResumen({ total, cierranHoy }: Tablero): string {
  return [
    plural(total, 'lote', 'lotes'),
    cierranHoy > 0 ? `${plural(cierranHoy, 'cierra', 'cierran')} hoy` : null,
    'hora de La Paz',
  ]
    .filter((parte) => parte != null)
    .join(' · ')
}

function Fila({ fila, primera }: { fila: FilaTablero; primera: boolean }) {
  return (
    <tr role="row" data-primera={primera ? '' : undefined}>
      <td role="cell" className="tablero-cierre">
        <time
          dateTime={fila.cierreIso}
          className={`flex items-center gap-1.75 font-mono text-[1.0625rem] leading-none font-bold whitespace-nowrap tabular-nums ${
            fila.cierraHoy ? 'text-rojo-claro' : ''
          }`}
        >
          {fila.cierraHoy ? (
            <span
              aria-hidden="true"
              className="bg-rojo-claro motion-safe:animate-[latir_1.9s_infinite] inline-block size-2 shrink-0 rounded-full"
            />
          ) : null}
          <span className={fila.cierraHoy ? '' : 'font-medium text-(--sobre-tinta)'}>
            {fila.dia}
          </span>
          {fila.hora}
        </time>
      </td>
      <th role="rowheader" scope="row" className="tablero-vehiculo min-w-0">
        <Link
          href={`/vehiculos/${fila.origen}/${fila.slug}`}
          className="tablero-enlace block font-semibold text-papel"
        >
          {fila.titulo}
        </Link>
        {fila.detalle ? (
          <span className="remate-dato block text-xs text-[rgba(251,252,253,.62)]">
            {fila.detalle}
          </span>
        ) : null}
      </th>
      <td role="cell" className="tablero-dano remate-dato min-w-0 text-(--sobre-tinta)">
        <span className="tablero-rotulo-celda text-[rgba(251,252,253,.62)]">Daño: </span>
        {fila.dano ?? SIN_DATO}
      </td>
      <td role="cell" className="tablero-titulo">
        <span className="tablero-rotulo-celda remate-dato text-[rgba(251,252,253,.62)]">
          Título:{' '}
        </span>
        <span className="tablero-marca" data-estado={fila.codigoTitulo ? 'titulo' : 'sin-dato'}>
          {fila.codigoTitulo ?? SIN_DATO}
        </span>
      </td>
      <td role="cell" className="tablero-condicion">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="tablero-rotulo-celda remate-dato text-[rgba(251,252,253,.62)]">
            Condición:
          </span>
          {fila.condiciones.map((condicion) => (
            <span key={condicion.texto} className="tablero-marca" data-estado={condicion.estado}>
              {condicion.texto}
            </span>
          ))}
        </span>
      </td>
      <td role="cell" className="tablero-precio">
        <span className="tablero-rotulo-celda remate-rotulo text-[0.625rem] text-[rgba(251,252,253,.62)]">
          Puesto en Bolivia
        </span>
        <span className="font-mono text-[0.9375rem] font-bold tabular-nums">{fila.precio}</span>
      </td>
    </tr>
  )
}

/**
 * «Subastas abiertas»: todas las subastas abiertas por hora de cierre, sobre
 * noche. La primera fila es la del reloj (filete rojo y fondo rojizo). Es una
 * tabla real, con `caption` y encabezados; bajo 900 px cada fila se apila como
 * tarjeta, sin scroll horizontal.
 *
 * Sin subastas abiertas no se renderiza. Un dato ausente dice «Sin dato»,
 * nunca un guion; la condición lleva ✓/✕ y texto, no solo color.
 */
export function TableroSubastas({ tablero }: { tablero: Tablero }) {
  if (tablero.filas.length === 0) return null

  return (
    <section
      aria-labelledby="tablero-titulo"
      className="bg-noche py-[clamp(44px,5vw,80px)] text-papel"
    >
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="tablero-titulo" className="remate-titulo-seccion">
            Subastas abiertas
          </h2>
          <p className="remate-rotulo text-(--sobre-tinta)">{lineaResumen(tablero)}</p>
        </div>
        <table role="table" className="tablero mt-6 w-full">
          <caption className="sr-only">
            Subastas abiertas, ordenadas por hora de cierre (hora de La Paz)
          </caption>
          <thead role="rowgroup">
            <tr role="row" className="remate-rotulo">
              <th role="columnheader" scope="col">
                Cierre
              </th>
              <th role="columnheader" scope="col">
                Vehículo
              </th>
              <th role="columnheader" scope="col">
                Daño
              </th>
              <th role="columnheader" scope="col">
                Título
              </th>
              <th role="columnheader" scope="col">
                Condición
              </th>
              <th role="columnheader" scope="col" className="tablero-precio">
                Puesto en Bolivia
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {tablero.filas.map((fila, indice) => (
              <Fila key={fila.id} fila={fila} primera={indice === 0} />
            ))}
          </tbody>
        </table>
        {tablero.hayMas ? (
          <p className="mt-5">
            <Link
              href="/vehiculos?origen=usa"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-papel underline underline-offset-3"
            >
              Ver todas las subastas
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  )
}
