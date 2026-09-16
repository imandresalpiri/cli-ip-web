import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import type { FiltrosPendientes, SetPendiente } from '../esquemas/filtros-pendientes'
import { CampoCasillas, conContador } from './campos-filtro'
import { CampoPrecio, FacetasUsa } from './facetas-usa'

const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

type Props = {
  opciones: OpcionesFiltro
  contadores: ContadoresFaceta
  pendiente: FiltrosPendientes
  setPendiente: SetPendiente
}

/** Las facetas y el botón de aplicar — el cuerpo que "CONTRAER" oculta
 * entero. Separado de `FiltrosCatalogo` para que ese componente no crezca
 * más allá del límite de líneas por función del proyecto. */
export function CuerpoFiltros({ opciones, contadores, pendiente, setPendiente }: Props) {
  const muestraFacetasUsa = !pendiente.origen?.length || pendiente.origen.includes('usa')

  return (
    <>
      <CampoCasillas
        etiqueta="Origen"
        seleccion={pendiente.origen ?? []}
        opciones={conContador(ORIGENES_VEHICULO, contadores.origen as Record<string, number>)}
        formatearEtiqueta={(o) => ETIQUETAS_ORIGEN[o as OrigenVehiculo]}
        onCambiar={(v) =>
          setPendiente((anterior) => ({
            ...anterior,
            origen: v.length ? (v as OrigenVehiculo[]) : null,
          }))
        }
      />
      <CampoCasillas
        etiqueta="Marca"
        seleccion={pendiente.marca ?? []}
        opciones={conContador(opciones.marcas, contadores.marca)}
        onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, marca: v.length ? v : null }))}
      />
      {muestraFacetasUsa && (
        <FacetasUsa
          opciones={opciones}
          contadores={contadores}
          pendiente={pendiente}
          setPendiente={setPendiente}
        />
      )}
      <CampoCasillas
        etiqueta="Carrocería"
        seleccion={pendiente.carroceria ?? []}
        opciones={conContador(opciones.carrocerias, contadores.carroceria)}
        onCambiar={(v) =>
          setPendiente((anterior) => ({ ...anterior, carroceria: v.length ? v : null }))
        }
      />
      <CampoPrecio pendiente={pendiente} setPendiente={setPendiente} />
      <button
        type="submit"
        className="etiqueta bg-tinta hover:bg-tinta-oscura w-full rounded-(--radius) px-5 py-3 !text-papel"
      >
        Ver resultados
      </button>
    </>
  )
}
