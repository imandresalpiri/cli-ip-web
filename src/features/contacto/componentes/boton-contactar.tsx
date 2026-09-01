'use client'

import { useState, useTransition } from 'react'
import type { ResultadoSolicitud } from '@/entities/solicitud/tipos'
import { leerOCrearVisitorToken } from '@/shared/visitante'
import { PantallaConfirmacion } from './pantalla-confirmacion'

type Props = {
  accion: (entrada: { visitorToken: string }) => Promise<ResultadoSolicitud>
  etiqueta?: string
}

export function BotonContactar({ accion, etiqueta = 'Contactar asesor disponible' }: Props) {
  const [resultado, setResultado] = useState<ResultadoSolicitud | null>(null)
  const [hayError, setHayError] = useState(false)
  const [pendiente, iniciarTransicion] = useTransition()

  function contactar() {
    setHayError(false)
    iniciarTransicion(async () => {
      try {
        const visitorToken = leerOCrearVisitorToken()
        setResultado(await accion({ visitorToken }))
      } catch {
        setHayError(true)
      }
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={contactar}
        disabled={pendiente}
        className="etiqueta flex h-12 items-center justify-center bg-[color:var(--color-rojo)] px-6 text-[color:var(--color-papel)] hover:bg-[color:var(--color-rojo-oscuro)] disabled:opacity-60"
      >
        {pendiente ? 'Buscando asesor…' : etiqueta}
      </button>
      {hayError && (
        <p className="dato mt-2 text-[color:var(--color-rojo)]">
          No se pudo completar. Probá de nuevo en un momento.
        </p>
      )}
      {resultado && (
        <PantallaConfirmacion resultado={resultado} onCerrar={() => setResultado(null)} />
      )}
    </>
  )
}
