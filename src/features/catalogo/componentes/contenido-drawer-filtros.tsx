import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import { CuerpoFiltros } from './cuerpo-filtros'
import type { SetFiltrosUrl } from './usar-filtros-pendientes'
import { useFiltrosPendientes } from './usar-filtros-pendientes'

type Props = {
  opciones: OpcionesFiltro
  contadores: ContadoresFaceta
  aplicado: EstadoUrlCatalogo
  setFiltros: SetFiltrosUrl
  onCerrar: () => void
}

/** El formulario que vive dentro del `Drawer` de `filtros-catalogo-movil.tsx`
 * — separado para que ese archivo solo monte esto mientras el drawer está
 * abierto (`{abierto && <ContenidoDrawerFiltros ... />}`), que es lo que le
 * da a `useFiltrosPendientes` un estado pendiente nuevo en cada apertura. */
export function ContenidoDrawerFiltros({
  opciones,
  contadores,
  aplicado,
  setFiltros,
  onCerrar,
}: Props) {
  const { pendiente, setPendiente, limpiar, aplicar } = useFiltrosPendientes(aplicado, setFiltros)

  function alEnviar(evento: Parameters<typeof aplicar>[0]) {
    aplicar(evento)
    // "Ver resultados" también cierra el drawer, se haya movido la URL o no
    // — es la señal de "terminé de tocar esto", no solo de "hubo un cambio".
    onCerrar()
  }

  return (
    <form
      aria-label="Filtrar catálogo"
      onSubmit={alEnviar}
      className="dato flex flex-col gap-5 p-4"
    >
      <div className="etiqueta flex items-center justify-between gap-3">
        Filtros
        <div className="flex items-center gap-3">
          <button type="button" onClick={limpiar}>
            LIMPIAR
          </button>
          <button type="button" onClick={onCerrar}>
            Cerrar
          </button>
        </div>
      </div>
      <CuerpoFiltros
        opciones={opciones}
        contadores={contadores}
        pendiente={pendiente}
        setPendiente={setPendiente}
      />
    </form>
  )
}
