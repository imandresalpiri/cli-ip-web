'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { formatearTiempoRestante, seleccionarCierreVigente } from '@/shared/fecha'

export type CierreVenta = {
  finSubastaUtc: string
  ubicacion: string | null
  fechaSubasta: string | null
}

type Props = {
  cierres: CierreVenta[]
  /** Ya resuelto en el servidor con `finDeHoyEnLaPaz`, nunca recalculado acá. */
  cierranHoy: number
}

type Vigente = { cierre: CierreVenta; restanteMs: number }

/**
 * Arranca sin nada visible (ni siquiera un "Calculando…"): la lectura del
 * servidor puede tener hasta una hora de antigüedad (`cacheLife('minutes')`), y
 * hasta que un `useEffect` confirme que sigue habiendo un cierre vigente, la
 * barra entera se queda oculta — sede y hora incluidas, no solo el número. Es
 * la única forma de cumplir "si al montar no queda ninguno vigente, la barra
 * no se renderiza" sin arriesgar un parpadeo de hidratación (ver
 * docs/DECISIONES.md).
 */
export function BarraVenta({ cierres, cierranHoy }: Props) {
  const [vigente, setVigente] = useState<Vigente | null>(null)

  useEffect(() => {
    function actualizar() {
      const ahoraMs = Date.now()
      const cierre = seleccionarCierreVigente(cierres, ahoraMs)
      setVigente(
        cierre ? { cierre, restanteMs: new Date(cierre.finSubastaUtc).getTime() - ahoraMs } : null,
      )
    }
    actualizar()
    const id = setInterval(actualizar, 1000)
    return () => clearInterval(id)
  }, [cierres])

  if (!vigente) return null

  const { cierre, restanteMs } = vigente
  const tiempoRestante = formatearTiempoRestante(restanteMs)
  const sedeYHora = [cierre.ubicacion, cierre.fechaSubasta].filter(Boolean).join(' · ')

  return (
    <div className="bg-noche-media">
      <div className="px-margen mx-auto flex max-w-(--ancho-max) flex-wrap items-center gap-x-6 gap-y-2 py-2.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] inline-block size-[7px] shrink-0 rounded-full"
          />
          <span className="etiqueta text-rojo-claro!">Remate en curso</span>
        </div>
        {sedeYHora ? <span className="dato text-(--sobre-tinta)">{sedeYHora}</span> : null}
        {tiempoRestante ? (
          <span className="dato text-papel">{tiempoRestante} para el primer cierre</span>
        ) : null}
        <Link
          href="/vehiculos"
          className="dato text-(--sobre-tinta) hover:text-papel ml-auto underline underline-offset-2"
        >
          {cierranHoy} {cierranHoy === 1 ? 'lote cierra' : 'lotes cierran'} hoy
        </Link>
      </div>
    </div>
  )
}
