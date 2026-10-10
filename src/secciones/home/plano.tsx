import type { Vehiculo } from '@/entities/vehiculo/tipos'

/** Ancho y alto declarados de la foto: el contenedor fija la proporción y la
 * foto la cubre (`object-cover`), pero el `<img>` lleva medidas explícitas
 * para que el navegador reserve el lugar antes de que llegue. */
const ANCHO = 960
const ALTO = 540

/**
 * El plano del lote destacado, a la derecha del hero (debajo en móvil).
 * Es el elemento LCP de la home: `eager`, `fetchpriority="high"`, nunca
 * `lazy`, y nace visible.
 */
export function Plano({ vehiculo }: { vehiculo: Vehiculo }) {
  return (
    <figure className="m-0 min-w-0 shrink grow-[1.25] basis-[520px]">
      <div className="bg-tinta-oscura relative aspect-video border border-[rgba(251,252,253,.45)]">
        {vehiculo.imagen ? (
          <img
            src={vehiculo.imagen}
            alt={vehiculo.titulo}
            width={ANCHO}
            height={ALTO}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>
      <figcaption className="remate-dato mt-3 text-(--sobre-tinta)">
        <span className="remate-bloque">{vehiculo.titulo}</span>
      </figcaption>
    </figure>
  )
}
