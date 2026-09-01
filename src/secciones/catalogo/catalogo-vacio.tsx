import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  filtrosActivos: boolean
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function CatalogoVacio({ filtrosActivos, botonContacto }: Props) {
  return (
    <div className="border-(--regla) border p-12 text-center">
      <p className="etiqueta">Sin resultados</p>
      <p className="mt-4 text-(--tenue)">
        {filtrosActivos
          ? 'Probá con menos filtros, o contactá a un asesor y lo buscamos por vos.'
          : 'Todavía no hay vehículos publicados en esta categoría. Contactá a un asesor y te avisamos apenas entre inventario.'}
      </p>
      <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        {filtrosActivos ? (
          <Link
            href="/vehiculos"
            className="etiqueta border-(--regla) flex h-12 items-center border px-6"
          >
            Ver todo el catálogo
          </Link>
        ) : null}
        {botonContacto}
      </div>
    </div>
  )
}
