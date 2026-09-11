import { createSerializer } from 'nuqs/server'
import {
  type EstadoUrlCatalogo,
  parsersFiltrosCatalogo,
  VISTAS_CATALOGO,
} from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

const ETIQUETAS_VISTA: Record<(typeof VISTAS_CATALOGO)[number], string> = {
  tabla: 'Tabla',
  rejilla: 'Rejilla',
  lista: 'Lista',
}

type Props = { estado: EstadoUrlCatalogo; basePath: string }

// Enlace server-rendered, no un toggle de estado de cliente: el documento de
// diseño pide explícitamente que el selector de vista navegue por URL.
// Cambiar de vista no reordena ni repagina — no se resetea `pagina`.
export function SelectorVista({ estado, basePath }: Props) {
  return (
    <div role="group" aria-label="Vista del catálogo" className="dato flex border border-(--cota)">
      {VISTAS_CATALOGO.map((vista) => {
        const activa = estado.vista === vista
        return (
          <a
            key={vista}
            href={serializar(basePath, { ...estado, vista })}
            role="button"
            aria-pressed={activa}
            className={
              activa
                ? 'bg-tinta text-papel px-3 py-1.5'
                : 'text-tenue hover:text-carbon px-3 py-1.5'
            }
          >
            {ETIQUETAS_VISTA[vista]}
          </a>
        )
      })}
    </div>
  )
}
