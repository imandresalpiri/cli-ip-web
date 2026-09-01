'use client'

import { useEffect, useState } from 'react'

const CIRCUNFERENCIA = 138
const UN_DIA_EN_MS = 86_400_000
const UNA_HORA_EN_MS = 3_600_000
const UN_MINUTO_EN_MS = 60_000

function formatearRestante(restanteMs: number): string {
  if (restanteMs <= 0) return 'Subasta cerrada'
  const dias = Math.floor(restanteMs / UN_DIA_EN_MS)
  const horas = Math.floor((restanteMs % UN_DIA_EN_MS) / UNA_HORA_EN_MS)
  const minutos = Math.floor((restanteMs % UNA_HORA_EN_MS) / UN_MINUTO_EN_MS)
  if (dias > 0) return `${dias.toString()}d ${horas.toString()}h para el cierre`
  if (horas > 0) return `${horas.toString()}h ${minutos.toString()}m para el cierre`
  return `${minutos.toString()}m para el cierre`
}

function Arco({ proporcionRestante, trazado }: { proporcionRestante: number; trazado: boolean }) {
  const offset = CIRCUNFERENCIA * (1 - proporcionRestante)
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="22" fill="none" stroke="var(--regla)" strokeWidth="3" />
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
        style={
          trazado ? { transition: 'stroke-dashoffset 1.5s cubic-bezier(.22,1,.36,1)' } : undefined
        }
      />
    </svg>
  )
}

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
          {restanteMs == null ? 'Calculando…' : formatearRestante(restanteMs)}
        </span>
      </div>
    </div>
  )
}
