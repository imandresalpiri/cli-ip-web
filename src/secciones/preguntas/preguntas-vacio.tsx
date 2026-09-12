import type { ReactNode } from 'react'
import { LaminaVacia } from '@/shared/ui/lamina-vacia'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function PreguntasVacio({ botonContacto }: Props) {
  return (
    <LaminaVacia className="min-h-64 justify-center">
      <p className="etiqueta">
        Todavía no publicamos preguntas frecuentes. Mientras tanto, el botón te asigna al asesor con
        turno disponible.
      </p>
      {botonContacto}
    </LaminaVacia>
  )
}
