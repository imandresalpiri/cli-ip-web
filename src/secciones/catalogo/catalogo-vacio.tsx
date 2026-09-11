import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  filtrosActivos: boolean
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
  /** Presente solo dentro de `/a/<handle>`: cambia el copy y el escape al perfil, no a `/vehiculos`. */
  asesor?: { nombre: string; handle: string }
}

/** El vacío filtrado a cero de `design/direccion-de-arte.md` («Vacíos y
 * 404»): lámina de borde punteado en `--velo`, un `0` en mono 46px en
 * `--cota`, título, copy y los dos botones. */
export function CatalogoVacio({ filtrosActivos, botonContacto, asesor }: Props) {
  const titulo = filtrosActivos ? 'Sin resultados' : 'Sin vehículos publicados'
  const copy = asesor
    ? filtrosActivos
      ? `Probá con menos filtros, o escribile a ${asesor.nombre} y lo busca por vos.`
      : `Todavía no hay vehículos publicados. Escribile a ${asesor.nombre} y te avisa apenas entre inventario.`
    : filtrosActivos
      ? 'Probá con menos filtros, o contactá a un asesor y lo buscamos por vos.'
      : 'Todavía no hay vehículos publicados en esta categoría. Contactá a un asesor y te avisamos apenas entre inventario.'

  return (
    <div className="border-(--velo) rounded-(--radius-panel) border border-dashed p-12 text-center">
      <p className="dato text-(--cota) text-[46px] leading-none">0</p>
      <p className="mt-4 text-lg font-semibold text-carbon">{titulo}</p>
      <p className="mt-2 text-(--tenue)">{copy}</p>
      <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        {filtrosActivos ? (
          <Link
            href={asesor ? `/a/${asesor.handle}` : '/vehiculos'}
            className="etiqueta border-(--cota) flex h-12 items-center border px-6"
          >
            Quitar filtros
          </Link>
        ) : null}
        {botonContacto}
      </div>
    </div>
  )
}
