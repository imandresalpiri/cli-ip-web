import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ConteoSubastas } from '@/entities/vehiculo/portada-remate'

type Props = {
  /** Con `abiertas: 0` la referencia no muestra el conteo: nunca «0 subastas». */
  conteo: ConteoSubastas
  totalLotes: number
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
  /** El plano del lote destacado, o `null` si no hay ningún lote publicado. */
  figura: ReactNode
}

function plural(n: number, uno: string, varios: string): string {
  return `${n.toString()} ${n === 1 ? uno : varios}`
}

/** «5 subastas abiertas · 2 cierran hoy». La segunda mitad solo cuando hay
 * alguna: «0 cierran hoy» no es un dato que alguien necesite leer primero. */
function textoConteo({ abiertas, cierranHoy }: ConteoSubastas): string {
  const base = plural(abiertas, 'subasta abierta', 'subastas abiertas')
  return cierranHoy > 0 ? `${base} · ${plural(cierranHoy, 'cierra', 'cierran')} hoy` : base
}

/**
 * Hero de «Hoja de remate»: tinta con retícula dibujada, referencia en mono
 * con el conteo vivo, titular condensado, bajada y dos botones; a la derecha
 * (debajo en móvil) el plano del lote destacado.
 *
 * El copy no depende de que haya subastas abiertas: sin ninguna, solo se
 * calla el conteo (`design/direccion-de-arte.md`, «Sin subastas abiertas»).
 * Todo texto de menos de 18 px va sobre `remate-bloque` (tinta sólida): la
 * retícula nunca queda detrás de él.
 *
 * El aire vertical cede con el alto de la ventana (`3.4svh`), igual que el
 * titular (`remate-titular`): cabecera, hero y franja del reloj tienen que
 * entrar en la primera pantalla de un portátil. Bajo 600 px, donde la
 * primera pantalla es el teléfono y el reloj tiene que verse entero, el aire
 * baja otro escalón y la bajada se queda en su primera frase (la segunda
 * sigue en el HTML, oculta: `docs/DECISIONES.md`, 2026-10-10).
 */
export function Hero({ conteo, totalLotes, botonContacto, figura }: Props) {
  return (
    <section aria-labelledby="hero-titulo" className="remate-reticula flex flex-1 text-papel">
      <div className="px-margen mx-auto flex w-full max-w-(--ancho-max) flex-wrap items-center gap-x-[clamp(24px,4vw,56px)] gap-y-5 py-[clamp(16px,min(4vw,3.4svh),56px)] max-[599px]:gap-y-3 max-[599px]:py-2.5">
        <div className="min-w-0 shrink grow basis-[380px]">
          <p className="remate-rotulo flex flex-wrap items-center gap-x-4.5 gap-y-2">
            {conteo.abiertas > 0 ? (
              <span className="remate-bloque inline-flex items-center gap-2 font-bold text-papel">
                <span
                  aria-hidden="true"
                  className="bg-rojo-claro motion-safe:animate-[latir_1.9s_infinite] inline-block size-2 shrink-0 rounded-full"
                />
                {textoConteo(conteo)}
              </span>
            ) : null}
            <span className="remate-bloque text-(--sobre-tinta)">
              Subasta EE. UU. · China · Oficina
            </span>
          </p>
          <h1 id="hero-titulo" className="remate-titular mt-3 max-[599px]:mt-2">
            El daño, el título y el precio,{' '}
            <span className="text-rojo-claro">antes de que pujes.</span>
          </h1>
          <p className="remate-bloque mt-4 text-[1.0625rem] text-(--sobre-tinta) max-[599px]:mt-3">
            Cada lote se publica con lo que importa marcado sobre el vehículo.
            <span className="max-[599px]:hidden">
              {' '}
              Lo que en otro lado se averigua después de pagar, acá está en la ficha.
            </span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 max-[599px]:mt-4 max-[599px]:gap-2">
            {botonContacto}
            <Link
              href="/vehiculos"
              className="etiqueta bg-tinta hover:bg-tinta-oscura flex h-12 items-center justify-center border border-[rgba(251,252,253,.7)] px-6 text-papel! transition-colors duration-160"
            >
              Ver los {totalLotes} lotes
            </Link>
          </div>
        </div>
        {figura}
      </div>
    </section>
  )
}
