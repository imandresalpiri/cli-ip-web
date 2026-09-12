import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

/** Los dos botones al final de `/comparar`: contacto rojo y volver de solo
 * borde, mismo par que `catalogo-vacio.tsx` (`design/direccion-de-arte.md`). */
export function AccionesComparacion({ botonContacto }: Props) {
  return (
    <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      {botonContacto}
      <Link
        href="/vehiculos"
        className="etiqueta border-(--cota) flex h-12 items-center justify-center border px-6"
      >
        Volver al catálogo
      </Link>
    </div>
  )
}
