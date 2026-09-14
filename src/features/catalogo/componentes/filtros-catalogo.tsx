'use client'

import { useState } from 'react'
import { useQueryStates } from 'nuqs'
import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { parsersFiltrosCatalogo } from '../esquemas/filtros'
import { CuerpoFiltros } from './cuerpo-filtros'
import { useFiltrosPendientes } from './usar-filtros-pendientes'

type Props = { opciones: OpcionesFiltro; contadores: ContadoresFaceta }

// Los cambios se acumulan en `pendiente` (useFiltrosPendientes) y solo llegan
// a la URL al enviar el formulario — nunca en cada `onChange`, a diferencia
// de la versión anterior. Los chips de filtro activo, el conteo de
// resultados y el resto de la página siguen leyendo la URL aplicada: nunca
// ven el estado pendiente de este componente. design/direccion-de-arte.md,
// sección `/vehiculos`.
export function FiltrosCatalogo({ opciones, contadores }: Props) {
  const [aplicado, setFiltros] = useQueryStates(parsersFiltrosCatalogo, { shallow: false })
  const { pendiente, setPendiente, limpiar, aplicar } = useFiltrosPendientes(aplicado, setFiltros)
  const [colapsado, setColapsado] = useState(false)

  return (
    <form
      aria-label="Filtrar catálogo"
      onSubmit={aplicar}
      className="dato md:sticky md:top-6 flex min-w-0 flex-[1_1_250px] flex-col gap-5 self-start rounded-(--radius-panel) border border-(--cota) bg-papel shadow-(--shadow-carta)"
    >
      <div
        className="etiqueta flex items-center justify-between gap-3 rounded-t-(--radius-panel) px-4 py-3 text-papel"
        style={{ background: 'var(--color-noche-media)' }}
      >
        Filtros
        <div className="flex items-center gap-3">
          <button type="button" onClick={limpiar}>
            LIMPIAR
          </button>
          <button
            type="button"
            aria-expanded={!colapsado}
            aria-controls="cuerpo-filtros"
            onClick={() => setColapsado((valor) => !valor)}
          >
            {colapsado ? 'MOSTRAR' : 'CONTRAER'}
          </button>
        </div>
      </div>

      {/* Clase condicional, no montaje condicional: así un acordeón que el
          visitante cerró a mano no se reabre al contraer y volver a mostrar
          el panel, y la selección pendiente nunca se pierde en el camino. */}
      <div id="cuerpo-filtros" className={colapsado ? 'hidden' : 'flex flex-col gap-5 px-4 pb-4'}>
        <CuerpoFiltros
          opciones={opciones}
          contadores={contadores}
          pendiente={pendiente}
          setPendiente={setPendiente}
        />
      </div>
    </form>
  )
}
