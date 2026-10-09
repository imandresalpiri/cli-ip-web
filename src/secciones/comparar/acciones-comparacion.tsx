import type { Route } from 'next'
import Link from 'next/link'

type Props = {
  /** El catálogo con la selección actual ya marcada (`?comparar=`): volver no
   * pierde lo que la persona venía comparando. */
  hrefCatalogo: string
}

/** El cierre de `/comparar`: solo «Volver al catálogo», de solo borde. El
 * contacto ya no vive acá: hay un botón por vehículo en el pie de la tabla,
 * ligado al lote (`design/arquitectura-informacion-catalogo.md`, E.2). */
export function AccionesComparacion({ hrefCatalogo }: Props) {
  return (
    <div className="mt-8">
      <Link
        // `as Route`: la selección va en el query y `typedRoutes` no la conoce.
        href={hrefCatalogo as Route}
        className="etiqueta border-(--cota) inline-flex h-12 items-center justify-center border px-6"
      >
        Volver al catálogo
      </Link>
    </div>
  )
}
