import type { ResultadoCambioClave, ResultadoIngreso } from './tipos'

/**
 * Las dos escrituras del acceso de cliente. `app` inyecta la implementación
 * concreta (`infra/supabase/portal/`), que es la única que ve la service key;
 * `features/portal/` depende solo de esta interfaz.
 */
export interface PortalRepositorio {
  ingresar(codigo: string, clave: string): Promise<ResultadoIngreso>
  cambiarClave(leadId: string, actual: string, nueva: string): Promise<ResultadoCambioClave>
}
