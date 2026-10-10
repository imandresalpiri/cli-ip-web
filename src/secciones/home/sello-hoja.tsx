import type { SelloHoja as Sello } from '@/entities/vehiculo/hoja-condicion'

const TONOS: Record<Sello['tono'], string> = {
  rojo: 'border-rojo text-rojo-oscuro',
  verde: 'border-ok text-ok',
  neutro: 'border-(--cota) text-(--tenue)',
}

/** La línea grande. El tiempo que falta es una cifra y va a 20 px; una ciudad
 * puede ser larga («Santa Cruz — Patio central») y va a 17 px, para que el
 * sello no pase del ancho de la hoja en un teléfono. */
const TAMANO_VALOR: Record<Sello['tono'], string> = {
  rojo: 'text-xl',
  verde: 'text-[1.0625rem]',
  neutro: 'text-[1.0625rem]',
}

/**
 * El sello de la hoja de condición: rojo y girado −5° sobre la esquina
 * superior derecha cuando la subasta está abierta («Cierra hoy · 3h 12m»),
 * verde para una unidad en stock («En oficina · Santa Cruz»).
 *
 * Bajo 600 px es estático y va en el flujo, arriba de la cabecera de la hoja:
 * sin giro y sin tapar ningún dato. Desde 600 px monta sobre el borde de la
 * hoja, que le reserva 64 px de aire arriba (`pt-16` en `hoja-condicion.tsx`).
 *
 * Es un Server Component: el tiempo que falta lo calcula el servidor
 * (`selloHoja`), igual que el badge de cierre de las tarjetas. El reloj que
 * corre es uno solo por página, el de la franja.
 */
export function SelloHoja({ sello }: { sello: Sello }) {
  const valor = sello.valor ? (
    <strong
      className={`block tracking-normal min-[600px]:whitespace-nowrap ${TAMANO_VALOR[sello.tono]}`}
    >
      {sello.cierreIso ? <time dateTime={sello.cierreIso}>{sello.valor}</time> : sello.valor}
      {sello.esHora ? <span className="sr-only"> (hora de La Paz)</span> : null}
    </strong>
  ) : null

  return (
    <p
      data-sello={sello.tono}
      className={`bg-papel rounded-(--radius-chico) z-3 mb-3.5 inline-flex max-w-full flex-col-reverse border-3 px-3 pt-1.5 pb-1.75 text-center font-mono text-[0.8125rem] leading-tight font-bold tracking-[0.06em] uppercase min-[600px]:absolute min-[600px]:-top-5.5 min-[600px]:right-[clamp(16px,4vw,44px)] min-[600px]:mb-0 min-[600px]:-rotate-5 ${TONOS[sello.tono]}`}
    >
      {/* En el HTML va primero el rótulo y después el valor («Cierra hoy ·
          3h 12m»); `flex-col-reverse` pone la cifra arriba, como en un sello. */}
      <span>{sello.rotulo}</span>
      {valor ? <span className="sr-only"> · </span> : null}
      {valor}
    </p>
  )
}
