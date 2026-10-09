'use client'

import type { ReactNode } from 'react'
import { useRef, useState, useTransition } from 'react'
import type { ResultadoSolicitud } from '@/entities/solicitud/tipos'
import { leerOCrearVisitorToken } from '@/shared/visitante'
import { PantallaConfirmacion } from './pantalla-confirmacion'

type Props = {
  accion: (entrada: { visitorToken: string }) => Promise<ResultadoSolicitud>
  /** Texto del botón — acepta nodo para que la cabecera pueda recortarlo bajo
   * `md:` (dos `span` con `hidden md:inline` / `md:hidden`) sin duplicar el
   * componente. Un `string` simple, el caso de todos los demás llamadores,
   * sigue siendo válido: `ReactNode` lo incluye. */
  etiqueta?: ReactNode
  /** `columna`: llena el ancho de su celda y deja que la etiqueta envuelva en
   * dos o tres renglones. Es el de `/comparar`, donde hay un botón por
   * vehículo en columnas de 112 px; el resto de las pantallas usa `natural`. */
  ancho?: 'natural' | 'columna'
}

const CLASES_ANCHO = {
  natural: 'h-12 px-6',
  columna: 'min-h-12 w-full px-2 py-2 text-center',
} as const

export function BotonContactar({
  accion,
  etiqueta = 'Contactar asesor disponible',
  ancho = 'natural',
}: Props) {
  const [resultado, setResultado] = useState<ResultadoSolicitud | null>(null)
  const [hayError, setHayError] = useState(false)
  const [pendiente, iniciarTransicion] = useTransition()
  const botonRef = useRef<HTMLButtonElement>(null)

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

  function cerrarConfirmacion() {
    setResultado(null)
    // El botón puede haber perdido el foco al deshabilitarse mientras la
    // acción estaba pendiente (un elemento deshabilitado no es enfocable),
    // así que <dialog> no siempre tiene a dónde devolverlo por su cuenta —
    // se hace explícito acá en vez de confiar solo en su comportamiento
    // nativo al cerrar.
    botonRef.current?.focus()
  }

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        onClick={contactar}
        disabled={pendiente}
        className={`etiqueta flex items-center justify-center bg-[color:var(--color-rojo)] text-papel! hover:bg-[color:var(--color-rojo-oscuro)] disabled:opacity-60 ${CLASES_ANCHO[ancho]}`}
      >
        {pendiente ? 'Buscando asesor…' : etiqueta}
      </button>
      {hayError && (
        <p className="dato mt-2 text-[color:var(--color-rojo)]">
          No se pudo completar. Probá de nuevo en un momento.
        </p>
      )}
      {resultado && <PantallaConfirmacion resultado={resultado} onCerrar={cerrarConfirmacion} />}
    </>
  )
}
