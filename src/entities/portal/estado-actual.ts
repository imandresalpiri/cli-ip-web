import type { VehiculoExpediente } from './tipos'

/**
 * Qué mostrar como estado actual de un vehículo en el expediente. `fase` es
 * el caso normal; cuando viene `null` (fase actual sin `client_label` o no
 * marcada `is_client_visible`) se recurre al hito más reciente de
 * `lineaTiempo` — sigue siendo un `client_label` real, no un texto inventado.
 * Sin ningún dato, el tercer caso evita una pantalla en blanco —
 * `.claude/rules/portal.md` pide tratar la falta de novedades como diseño.
 */
export type EstadoActualVehiculo =
  | { tipo: 'fase_visible'; nombre: string; descripcion: string | null }
  | { tipo: 'ultima_del_historial'; nombre: string; descripcion: string | null; fecha: string }
  | { tipo: 'sin_informacion' }

function hitoMasReciente(vehiculo: VehiculoExpediente) {
  return vehiculo.lineaTiempo.reduce<VehiculoExpediente['lineaTiempo'][number] | null>(
    (masReciente, hito) => {
      if (!masReciente) return hito
      return new Date(hito.fecha).getTime() > new Date(masReciente.fecha).getTime()
        ? hito
        : masReciente
    },
    null,
  )
}

export function estadoActualVehiculo(vehiculo: VehiculoExpediente): EstadoActualVehiculo {
  if (vehiculo.fase) {
    return {
      tipo: 'fase_visible',
      nombre: vehiculo.fase.nombre,
      descripcion: vehiculo.fase.descripcion,
    }
  }

  const hito = hitoMasReciente(vehiculo)
  if (hito) {
    return {
      tipo: 'ultima_del_historial',
      nombre: hito.fase,
      descripcion: hito.descripcion,
      fecha: hito.fecha,
    }
  }

  return { tipo: 'sin_informacion' }
}
