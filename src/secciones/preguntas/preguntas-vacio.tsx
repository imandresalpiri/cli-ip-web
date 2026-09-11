import type { ReactNode } from 'react'
import { LaminaTecnica } from '@/shared/ui/lamina-tecnica'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function PreguntasVacio({ botonContacto }: Props) {
  return (
    <div className="border-(--regla) relative flex min-h-64 flex-col items-center justify-center gap-4 border p-12 text-center">
      <LaminaTecnica />
      <p className="etiqueta">
        Todavía no publicamos preguntas frecuentes. Mientras tanto, el botón te asigna al asesor con
        turno disponible.
      </p>
      {botonContacto}
    </div>
  )
}
