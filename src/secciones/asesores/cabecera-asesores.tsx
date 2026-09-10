import type { ReactNode } from 'react'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function CabeceraAsesores({ botonContacto }: Props) {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Equipo</p>
        <h1 className="display mt-2 text-carbon">Quién te atiende</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Todos trabajan con el mismo inventario. Elegí a quien te atienda, o dejá que el turno lo
          decida.
        </p>
        <div className="mt-8">{botonContacto}</div>
      </div>
    </div>
  )
}
