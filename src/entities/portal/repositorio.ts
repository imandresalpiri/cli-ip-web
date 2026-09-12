import type { Expediente, ResultadoCambioClave, ResultadoIngreso } from './tipos'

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
}
