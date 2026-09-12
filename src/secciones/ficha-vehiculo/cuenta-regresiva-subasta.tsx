'use client'

import { useEffect, useState } from 'react'
import { formatearTiempoRestante } from '@/shared/fecha'

const CIRCUNFERENCIA = 138
const UN_DIA_EN_MS = 86_400_000

function Arco({ proporcionRestante, trazado }: { proporcionRestante: number; trazado: boolean }) {
  const offset = CIRCUNFERENCIA * (1 - proporcionRestante)
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="22" fill="none" stroke="var(--linea-2)" strokeWidth="3" />
      <circle
        cx="26"
        cy="26"
        r="22"
        fill="none"
        stroke="var(--color-rojo)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={CIRCUNFERENCIA}
        strokeDashoffset={offset}
        transform="rotate(-90 26 26)"
        className={
          trazado
            ? 'transition-[stroke-dashoffset] duration-1500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none motion-reduce:duration-0'
            : undefined
        }
      />
    </svg>
  )
}

/** Arco + tiempo restante — solo tiene sentido mientras `finSubastaUtc` sigue
 * en el futuro. La comparación con "ahora" ocurre entera acá adentro, en un
 * `useEffect`, nunca en el shell prerenderizado (rompería el build con
 * `cacheComponents`): quien la usa le pasa `finSubastaUtc` siempre que exista,
 * y este componente decide, ya montado, si todavía hay algo que mostrar. */
export function CuentaRegresivaSubasta({ finSubastaUtc }: { finSubastaUtc: string }) {
  const [restanteMs, setRestanteMs] = useState<number | null>(null)
  const [trazado, setTrazado] = useState(false)

  useEffect(() => {
    const fin = new Date(finSubastaUtc).getTime()
    const actualizar = () => setRestanteMs(fin - Date.now())
    actualizar()
    const id = setInterval(actualizar, 1000)
    const cuadro = requestAnimationFrame(() => setTrazado(true))
    return () => {
      clearInterval(id)
      cancelAnimationFrame(cuadro)
    }
  }, [finSubastaUtc])

  if (restanteMs != null && restanteMs <= 0) return null

  const proporcion = restanteMs == null ? 1 : Math.max(0, Math.min(1, restanteMs / UN_DIA_EN_MS))

  return (
    <div className="flex items-center gap-3">
      <Arco proporcionRestante={proporcion} trazado={trazado} />
      <div>
        <span
          aria-hidden="true"
          className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] mr-2 inline-block size-[7px] rounded-full"
        />
        <span className="dato text-carbon">
          {restanteMs == null
            ? 'Calculando…'
            : `${formatearTiempoRestante(restanteMs)} para el cierre`}
        </span>
      </div>
    </div>
  )
}
