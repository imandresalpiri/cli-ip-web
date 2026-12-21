import { CajaAviso } from './caja-aviso'
import { IdentidadLegal } from './identidad-legal'

type Props = {
  titulo: string
  bajada: string
  razonSocial: string | null
  nit: string | null
  fechaActualizacion: string
  /** Ninguna de las cinco páginas pasó por un abogado todavía
   * (`.claude/rules/legales.md`, `docs/PENDIENTES.md`). El día que una lo haga,
   * su `page.tsx` pasa `true` y esta caja deja de mostrarse en esa página. */
  revisadoPorAbogado?: boolean
}

export function CabeceraLegal({
  titulo,
  bajada,
  razonSocial,
  nit,
  fechaActualizacion,
  revisadoPorAbogado = false,
}: Props) {
  return (
    <div className="border-(--linea) relative border-b py-12">
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Legal</p>
        <h1 className="display mt-2 text-carbon">{titulo}</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">{bajada}</p>
        <div className="mt-6 flex max-w-190 flex-col gap-3">
          <IdentidadLegal
            razonSocial={razonSocial}
            nit={nit}
            fechaActualizacion={fechaActualizacion}
          />
          {revisadoPorAbogado ? null : (
            <CajaAviso>
              Este contenido lo redactó el equipo como borrador, sin que todavía lo revise un
              abogado.
            </CajaAviso>
          )}
        </div>
      </div>
    </div>
  )
}
