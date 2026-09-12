import type { ArchivoDocumento, Expediente, ResultadoCambioClave, ResultadoIngreso } from './tipos'

/**
 * Las escrituras y la lectura del acceso de cliente. `app` inyecta la
 * implementación concreta (`infra/supabase/portal/`), que es la única que ve
 * la service key; `features/portal/` depende solo de esta interfaz.
 */
export interface PortalRepositorio {
  ingresar(codigo: string, clave: string): Promise<ResultadoIngreso>
  cambiarClave(leadId: string, actual: string, nueva: string): Promise<ResultadoCambioClave>
  /**
   * Sin `Resultado*` con `ok`: la regla de respuestas indistinguibles de
   * `ingresar` existe para no darle a un atacante un oráculo de qué códigos
   * existen, y no aplica acá — la sesión ya está abierta y le pertenece al
   * dueño del expediente. Un jsonb con forma inesperada o un error del RPC se
   * propagan como excepción, sin capturar.
   */
  obtenerExpediente(leadId: string): Promise<Expediente>
  /**
   * `null` en los mismos cuatro casos que `web.portal_document_path` colapsa
   * a propósito —documento inexistente, de otro lead, no visible, o de un
   * tipo fuera de la allowlist— y también ante cualquier fallo de Storage
   * (firma o lectura): un error que saliera distinto sería un oráculo de cuál
   * de los dos pasó. Mismo criterio que `ingresar`, aplicado acá porque el
   * `documentoId` sigue siendo un dato que puede no pertenecerle a quien lo
   * pide, a diferencia de `obtenerExpediente`.
   */
  obtenerArchivoDocumento(leadId: string, documentoId: string): Promise<ArchivoDocumento | null>
}
