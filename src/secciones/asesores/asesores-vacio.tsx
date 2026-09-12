import type { ReactNode } from 'react'
import { LaminaVacia } from '@/shared/ui/lamina-vacia'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

/** «Vacíos y 404» (`design/direccion-de-arte.md`): lámina de borde punteado,
 * acá con el círculo punteado propio de «Sin asesores». */
export function AsesoresVacio({ botonContacto }: Props) {
  return (
    <LaminaVacia className="min-h-64 justify-center">
      <div className="etiqueta border-(--velo) flex size-15.5 items-center justify-center rounded-full border border-dashed text-(--tenue)">
        SIN FOTO
      </div>
      <p className="etiqueta max-w-prose">
        Estamos completando los perfiles del equipo. Mientras tanto, el botón te asigna al asesor
        con turno disponible.
      </p>
      {botonContacto}
    </LaminaVacia>
  )
}
