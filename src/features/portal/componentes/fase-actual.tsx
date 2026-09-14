import { estadoActualVehiculo } from '@/entities/portal/estado-actual'
import type { VehiculoExpediente } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'

const PROXIMA_ACTUALIZACION = 'La próxima actualización aparece acá en cuanto tu asesor la cargue.'

/**
 * El estado actual del vehículo — uno de los cuatro momentos de
 * `docs/CONVERSION.md` que hay que tratar como diseño, no como error. Cuando
 * `fase` viene en `null`, `estadoActualVehiculo` ya resolvió el mejor dato
 * disponible (el último hito visible, o nada); acá solo se elige el copy de
 * cada rama, sin volver a mirar `color` ni `orden`.
 */
export function FaseActual({ vehiculo }: { vehiculo: VehiculoExpediente }) {
  const estado = estadoActualVehiculo(vehiculo)

  if (estado.tipo === 'sin_informacion') {
    return (
      <div className="rounded-(--radius-panel) bg-papel-hondo p-4">
        <p className="etiqueta">Estado</p>
        <p className="mt-1 text-(--tenue)">
          Todavía no hay una etapa visible cargada para este vehículo. {PROXIMA_ACTUALIZACION}
        </p>
      </div>
    )
  }

  if (estado.tipo === 'ultima_del_historial') {
    // Antes era la misma caja pixel por pixel que «Estado actual» (mismo
    // fondo, misma etiqueta, mismo tamaño): distinguirla dependía de leer el
    // texto, y en un vistazo se confundían. Acá no hay tono de alerta que
    // pedir prestado — --color-aviso es literalmente "advertencia" y esto no
    // es una mala noticia, es una foto del pasado. La señal es apagar el
    // color en vez de encenderlo: etiqueta y título pasan de --color-tinta/
    // carbon (vivo, el de "ahora") a --tenue (el mismo gris que ya usan la
    // fecha y la descripción acá abajo) más una franja izquierda en --linea,
    // el mismo token con el que `LineaTiempo` marca cada hito — es
    // literalmente el hito más reciente de esa lista, mostrado por
    // adelantado.
    return (
      <div className="rounded-(--radius-panel) border-(--linea) border-l-4 bg-papel-hondo p-4">
        <p className="etiqueta text-(--tenue)">Última actualización visible</p>
        <p className="mt-1 text-lg font-semibold text-(--tenue)">{estado.nombre}</p>
        <p className="dato mt-1 text-(--tenue)">{formatearFechaLegal(estado.fecha)}</p>
        {estado.descripcion ? <p className="mt-2 text-(--tenue)">{estado.descripcion}</p> : null}
        <p className="mt-3 text-(--tenue)">{PROXIMA_ACTUALIZACION}</p>
      </div>
    )
  }

  return (
    <div className="rounded-(--radius-panel) bg-papel-hondo p-4">
      <p className="etiqueta">Estado actual</p>
      <p className="mt-1 text-lg font-semibold text-carbon">{estado.nombre}</p>
      {estado.descripcion ? <p className="mt-2 text-(--tenue)">{estado.descripcion}</p> : null}
    </div>
  )
}
