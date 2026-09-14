import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import type { FiltrosPendientes, SetPendiente } from '../esquemas/filtros-pendientes'
import { CampoBooleano, CampoCasillas, CampoNumero, conContador } from './campos-filtro'

// Daño principal, código de título y condición solo aplican a `usa`: si el
// filtro de origen PENDIENTE ya excluye `usa`, este bloque entero no se
// renderiza (no vacío, no deshabilitado — directamente ausente), y decide eso
// mirando lo que el visitante está tildando ahora mismo, no lo que ya está en
// la URL — si esperara a la URL, marcar y desmarcar `usa` en el panel nunca
// movería este bloque hasta aplicar. Ver `CuerpoFiltros`, que calcula
// `muestraFacetasUsa` a partir de `pendiente.origen`.
type FacetasUsaProps = {
  opciones: OpcionesFiltro
  contadores: ContadoresFaceta
  pendiente: FiltrosPendientes
  setPendiente: SetPendiente
}

export function FacetasUsa({ opciones, contadores, pendiente, setPendiente }: FacetasUsaProps) {
  return (
    <>
      {opciones.danos.length > 0 && (
        <CampoCasillas
          etiqueta="Daño principal"
          seleccion={pendiente.dano ?? []}
          opciones={conContador(opciones.danos, contadores.dano)}
          onCambiar={(v) =>
            setPendiente((anterior) => ({ ...anterior, dano: v.length ? v : null }))
          }
        />
      )}
      {opciones.codigosTitulo.length > 0 && (
        <CampoCasillas
          etiqueta="Código de título"
          seleccion={pendiente.codigoTitulo ?? []}
          opciones={conContador(opciones.codigosTitulo, contadores.codigoTitulo)}
          onCambiar={(v) =>
            setPendiente((anterior) => ({ ...anterior, codigoTitulo: v.length ? v : null }))
          }
        />
      )}
      <details className="min-w-0" open>
        <summary className="etiqueta cursor-pointer select-none py-1">Condición</summary>
        <div className="mt-1.5 flex flex-col gap-1.5">
          <CampoBooleano
            etiqueta="Enciende y anda"
            contador={contadores.enciendeYAnda}
            valor={pendiente.enciendeYAnda ?? false}
            onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, enciendeYAnda: v }))}
          />
          <CampoBooleano
            etiqueta="Tiene llave"
            contador={contadores.tieneLlave}
            valor={pendiente.tieneLlave ?? false}
            onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, tieneLlave: v }))}
          />
        </div>
      </details>
    </>
  )
}

export function CampoPrecio({
  pendiente,
  setPendiente,
}: {
  pendiente: FiltrosPendientes
  setPendiente: SetPendiente
}) {
  return (
    <details className="min-w-0" open>
      <summary className="etiqueta cursor-pointer select-none py-1">Precio (USD)</summary>
      <div className="mt-1.5 flex gap-2">
        <CampoNumero
          etiqueta="Desde"
          valor={pendiente.precioMin}
          onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, precioMin: v }))}
        />
        <CampoNumero
          etiqueta="Hasta"
          valor={pendiente.precioMax}
          onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, precioMax: v }))}
        />
      </div>
    </details>
  )
}
