'use client'

import { useEffect } from 'react'
import { leerOCrearVisitorToken } from '@/shared/visitante'

type Props = {
  accion: (entrada: { visitorToken: string }) => Promise<void>
}

/** Sin salida visual. Si la analítica falla, no debe notarse. */
export function RegistradorEvento({ accion }: Props) {
  useEffect(() => {
    accion({ visitorToken: leerOCrearVisitorToken() }).catch(() => {
      // silencio a propósito: ver .claude/rules/medicion.md
    })
    // Se dispara una sola vez al montar la página que lo use.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
