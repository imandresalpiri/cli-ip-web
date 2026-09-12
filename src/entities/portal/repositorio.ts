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
   * `null` en los cuatro casos que `web.portal_document_path` colapsa a
   * propósito —documento inexistente, de otro lead, no visible, o de un tipo
   * fuera de la allowlist— y también ante un fallo de infraestructura (el RPC
   * devuelve `error`, falla la firma, o el `fetch` del archivo no responde
   * `ok`): de cara al HTTP de salida los dos tienen que verse igual, un
   * error que saliera distinto sería un oráculo de cuál de los dos pasó.
   * Puertas adentro sí se distinguen — la implementación
   * (`infra/supabase/portal/documentos.ts`) deja rastro en `console.error`
   * solo para el segundo grupo, nunca para el primero.
   */
  obtenerArchivoDocumento(leadId: string, documentoId: string): Promise<ArchivoDocumento | null>
}
