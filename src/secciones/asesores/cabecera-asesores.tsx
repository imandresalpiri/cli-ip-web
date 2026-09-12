import type { ReactNode } from 'react'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function CabeceraAsesores({ botonContacto }: Props) {
  return (
    <div className="bg-tinta relative">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
        <p className="etiqueta text-(--sobre-tinta)!">Equipo</p>
        <h1 className="display mt-2 text-papel">Quién te atiende</h1>
        <p className="dato mt-4 max-w-prose text-(--sobre-tinta)">
          Todos trabajan con el mismo inventario. Elegí a quien te atienda, o dejá que el turno lo
          decida.
        </p>
        <div className="mt-8">{botonContacto}</div>
      </div>
    </div>
  )
}
