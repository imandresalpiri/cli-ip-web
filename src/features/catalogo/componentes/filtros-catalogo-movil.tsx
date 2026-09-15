'use client'

import { useRef, useState } from 'react'
import { useQueryStates } from 'nuqs'
import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { Drawer } from '@/shared/ui/drawer'
import { parsersFiltrosCatalogo } from '../esquemas/filtros'
import { ContenidoDrawerFiltros } from './contenido-drawer-filtros'

type Props = { opciones: OpcionesFiltro; contadores: ContadoresFaceta }

/** La versión de `FiltrosCatalogo` para menos de 768px: un botón fijo al
 * fondo de la pantalla abre el mismo panel dentro de un `Drawer` que entra
 * desde abajo, en vez del panel lateral pegajoso de escritorio.
 * `app/vehiculos/page.tsx` y `app/a/[handle]/page.tsx` renderizan esto O el
 * panel de escritorio según `shared/dispositivo.ts` — nunca los dos a la vez
 * (paga el HTML y el JS de los dos). design/direccion-de-arte.md, `/vehiculos`.
 *
 * `ContenidoDrawerFiltros` solo se monta mientras `abierto` es `true`: cada
 * apertura es un montaje nuevo de `useFiltrosPendientes`, así que el estado
 * pendiente siempre arranca igual a la URL aplicada — cerrar por Escape o
 * por el fondo con cambios pendientes los descarta, no los deja esperando
 * la próxima apertura.
 */
export function FiltrosCatalogoMovil({ opciones, contadores }: Props) {
  const [aplicado, setFiltros] = useQueryStates(parsersFiltrosCatalogo, { shallow: false })
  const [abierto, setAbierto] = useState(false)
  const disparadorRef = useRef<HTMLButtonElement>(null)

  function cerrar() {
    setAbierto(false)
    // `<dialog>` intenta devolver el foco solo — ver shared/ui/drawer.tsx
    // sobre por qué este botón lo hace explícito igual.
    disparadorRef.current?.focus()
  }

  return (
    <>
      <button
        ref={disparadorRef}
        type="button"
        onClick={() => setAbierto(true)}
        aria-haspopup="dialog"
        className="etiqueta bg-tinta text-papel! fixed inset-x-0 bottom-0 z-30 flex h-12 items-center justify-center md:hidden"
      >
        Filtros
      </button>
      <Drawer abierto={abierto} onCerrar={cerrar} etiqueta="Filtrar catálogo">
        {abierto && (
          <ContenidoDrawerFiltros
            opciones={opciones}
            contadores={contadores}
            aplicado={aplicado}
            setFiltros={setFiltros}
            onCerrar={cerrar}
          />
        )}
      </Drawer>
    </>
  )
}
