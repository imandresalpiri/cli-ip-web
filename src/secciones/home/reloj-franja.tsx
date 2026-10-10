'use client'

import { type ReactNode, useEffect, useState } from 'react'

export type CierreReloj = {
  /** Instante absoluto del cierre, en ms. El reloj nunca recibe un "faltan
   * tantos segundos": la página está cacheada y eso envejece. */
  finMs: number
  /** Ya renderizados en el servidor: el reloj elige, no redacta. */
  lote: ReactNode
  precio: ReactNode
}

type Props = {
  /** Hasta tres, por cierre ascendente. */
  cierres: CierreReloj[]
  /** El "ahora" con el que el servidor armó la página: el primer render usa
   * este instante y no `Date.now()`, para que coincida con el HTML servido. */
  ahoraMs: number
  /** La franja sin reloj (lote en stock), para cuando no queda ningún cierre. */
  sinCierres: ReactNode
}

type Estado = {
  ahora: number
  digitos: string
  /** Cuántas veces giró cada dígito, contando desde la derecha. Con
   * `prefers-reduced-motion` nunca sube: la celda cambia sin girar. */
  giros: number[]
}

const dos = (n: number) => n.toString().padStart(2, '0')

function partes(restanteMs: number): [number, number, number] {
  // `ceil` y no `floor`: con 400 ms por delante el reloj dice 00:00:01, y al
  // llegar a cero ya no hay cierre vigente. Nunca se pinta 00:00:00.
  const s = Math.ceil(restanteMs / 1000)
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
}

function vigente(cierres: CierreReloj[], ahora: number): CierreReloj | undefined {
  return cierres.find((cierre) => cierre.finMs > ahora)
}

function digitosEn(cierres: CierreReloj[], ahora: number): string {
  const cierre = vigente(cierres, ahora)
  return cierre
    ? partes(cierre.finMs - ahora)
        .map(dos)
        .join('')
    : ''
}

function avanzar(previo: Estado, cierres: CierreReloj[], ahora: number, gira: boolean): Estado {
  const digitos = digitosEn(cierres, ahora)
  if (!gira) return { ahora, digitos, giros: previo.giros }
  const giros = [...previo.giros]
  for (let d = 0; d < digitos.length; d++) {
    if (digitos.at(-1 - d) !== previo.digitos.at(-1 - d)) giros[d] = (giros[d] ?? 0) + 1
  }
  return { ahora, digitos, giros }
}

/**
 * El reloj de tablero partido del próximo cierre: el único componente cliente
 * de la primera mitad de la home, y la única vez que aparece en la página.
 *
 * Calcula contra el instante absoluto de cierre. Al vencer uno pasa al
 * siguiente de la lista; sin ninguno, devuelve `sinCierres` (la franja con un
 * lote en stock). Solo gira el dígito que cambia, y con
 * `prefers-reduced-motion` cambia sin girar.
 */
export function RelojFranja({ cierres, ahoraMs, sinCierres }: Props) {
  const [estado, setEstado] = useState<Estado>(() => ({
    ahora: ahoraMs,
    digitos: digitosEn(cierres, ahoraMs),
    giros: [],
  }))

  useEffect(() => {
    const gira = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    function tic() {
      setEstado((previo) => avanzar(previo, cierres, Date.now(), gira))
    }
    tic()
    const id = setInterval(tic, 1000)
    return () => clearInterval(id)
  }, [cierres])

  const cierre = vigente(cierres, estado.ahora)
  if (!cierre) return sinCierres

  const [h, m, s] = partes(cierre.finMs - estado.ahora)
  const total = estado.digitos.length

  return (
    <div className="px-margen mx-auto flex max-w-(--ancho-max) flex-wrap items-center gap-x-[clamp(20px,3vw,44px)] gap-y-4.5 py-[clamp(16px,2vw,24px)] max-[599px]:gap-y-3 max-[599px]:py-3">
      {cierre.lote}
      <div
        role="timer"
        aria-label="Tiempo para el cierre del lote"
        className="remate-reloj remate-reloj-caja shrink-0"
      >
        <span className="sr-only">
          {h} h {m} min {s} s
        </span>
        {[...estado.digitos].map((digito, i) => {
          const d = total - 1 - i
          const giros = estado.giros[d] ?? 0
          return (
            <span
              key={`${d.toString()}:${giros.toString()}`}
              aria-hidden="true"
              className="contents"
            >
              {d === 3 || d === 1 ? <span className="remate-reloj-sep">:</span> : null}
              <span
                data-digito
                className={`remate-reloj-celda${giros > 0 ? ' remate-reloj-gira' : ''}`}
              >
                {digito}
              </span>
            </span>
          )
        })}
      </div>
      {cierre.precio}
    </div>
  )
}
