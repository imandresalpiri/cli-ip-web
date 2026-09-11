import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  filtrosActivos: boolean
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
  /** Presente solo dentro de `/a/<handle>`: cambia el copy y el escape al perfil, no a `/vehiculos`. */
  asesor?: { nombre: string; handle: string }
}

export function CatalogoVacio({ filtrosActivos, botonContacto, asesor }: Props) {
  const copy = asesor
    ? filtrosActivos
      ? `Probá con menos filtros, o escribile a ${asesor.nombre} y lo busca por vos.`
      : `Todavía no hay vehículos publicados. Escribile a ${asesor.nombre} y te avisa apenas entre inventario.`
    : filtrosActivos
      ? 'Probá con menos filtros, o contactá a un asesor y lo buscamos por vos.'
      : 'Todavía no hay vehículos publicados en esta categoría. Contactá a un asesor y te avisamos apenas entre inventario.'

  return (
    <div className="border-(--regla) border p-12 text-center">
      <p className="etiqueta">Sin resultados</p>
      <p className="mt-4 text-(--tenue)">{copy}</p>
      <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        {filtrosActivos ? (
          <Link
            href={asesor ? `/a/${asesor.handle}` : '/vehiculos'}
            className="etiqueta border-(--control) flex h-12 items-center border px-6"
          >
            {asesor ? 'Ver todo el inventario' : 'Ver todo el catálogo'}
          </Link>
        ) : null}
        {botonContacto}
      </div>
    </div>
  )
}
