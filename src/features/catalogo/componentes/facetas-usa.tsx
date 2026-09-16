import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import type { FiltrosPendientes, SetPendiente } from '../esquemas/filtros-pendientes'
import { CampoBooleano, CampoCasillas, CampoPrecioNumero, conContador } from './campos-filtro'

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
  // La casilla solo tiene sentido con un rango puesto: sin rango, todos los
  // lotes (con precio o sin él) se muestran igual, así que preguntar por
  // incluir los que no tienen precio no significa nada todavía. Ausente, no
  // deshabilitada — mismo criterio que `FacetasUsa` con el origen pendiente.
  const rangoActivo = pendiente.precioMin != null || pendiente.precioMax != null
  const rangoInvertido =
    pendiente.precioMin != null &&
    pendiente.precioMax != null &&
    pendiente.precioMin > pendiente.precioMax

  return (
    <details className="min-w-0" open>
      <summary className="etiqueta cursor-pointer select-none py-1">
        Puesto en Bolivia (USD)
      </summary>
      <div className="mt-1.5 flex flex-col gap-1.5">
        <div className="flex gap-2">
          <CampoPrecioNumero
            etiqueta="Desde"
            valor={pendiente.precioMin}
            onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, precioMin: v }))}
          />
          <CampoPrecioNumero
            etiqueta="Hasta"
            valor={pendiente.precioMax}
            onCambiar={(v) => setPendiente((anterior) => ({ ...anterior, precioMax: v }))}
          />
        </div>
        {rangoInvertido && (
          <p className="dato text-rojo text-xs">El mínimo no puede ser mayor que el máximo.</p>
        )}
        {rangoActivo && (
          <label className="dato flex items-center gap-2">
            <input
              type="checkbox"
              checked={pendiente.incluirSinPrecio !== false}
              onChange={(evento) =>
                setPendiente((anterior) => ({
                  ...anterior,
                  incluirSinPrecio: evento.target.checked ? null : false,
                }))
              }
            />
            Incluir lotes sin precio publicado
          </label>
        )}
      </div>
    </details>
  )
}
