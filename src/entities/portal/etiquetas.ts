export type TonoEstadoDocumento = 'ok' | 'aviso' | 'alerta' | 'neutro'

/**
 * A diferencia de `fase.nombre` (que ya llega como `client_label`), el
 * `estado` crudo de un documento sale del CRM sin traducir (`"rejected"` en
 * los datos reales). Este es el único lugar que lo interpreta. Un valor que
 * el CRM agregue sin avisar cae al tono neutro en vez de romper la pantalla
 * — mismo criterio de tolerancia que el resto del mapper del portal.
 */
export function etiquetaEstadoDocumento(estado: string): {
  etiqueta: string
  tono: TonoEstadoDocumento
} {
  switch (estado) {
    case 'approved':
      return { etiqueta: 'Aprobado', tono: 'ok' }
    case 'pending':
      return { etiqueta: 'Pendiente', tono: 'aviso' }
    case 'rejected':
      return { etiqueta: 'Rechazado', tono: 'alerta' }
    default:
      return { etiqueta: estado.replaceAll('_', ' '), tono: 'neutro' }
  }
}

/** Mismo criterio que `etiquetaEstadoDocumento`: `medio` de pago tampoco llega traducido. */
export function etiquetaMedioPago(medio: string): string {
  switch (medio) {
    case 'cash':
      return 'Efectivo'
    case 'transfer':
      return 'Transferencia'
    case 'check':
      return 'Cheque'
    default:
      return medio.replaceAll('_', ' ')
  }
}
