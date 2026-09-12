import { aExpediente } from '@/entities/portal/mapper'
import type { PortalRepositorio } from '@/entities/portal/repositorio'
import type { Expediente, ResultadoCambioClave, ResultadoIngreso } from '@/entities/portal/tipos'
import { clientePortal } from './cliente'
import { obtenerArchivoDocumento } from './documentos'

export const portalRepositorio: PortalRepositorio = {
  /**
   * Acá se cierra la única diferencia que la base no resuelve sola.
   *
   * `web.portal_login` devuelve cero filas para código inexistente, acceso
   * revocado y clave incorrecta —eso ya es indistinguible—, pero cuando el
   * acceso está bloqueado por intentos fallidos **lanza** una excepción con
   * errcode 42501. Si esa rama saliera distinta, probar seis veces cada código
   * diría cuáles existen: los que se bloquean. Las dos formas de fallar salen
   * por el mismo `{ ok: false }`.
   *
   * El `catch` cubre además el corte de red. Un cliente que no puede entrar
   * porque Supabase está caído ve el mismo mensaje que uno que se equivocó de
   * clave; es peor mensaje de error y es la única forma de que el canal no
   * vuelva a abrirse por el costado.
   */
  async ingresar(codigo: string, clave: string): Promise<ResultadoIngreso> {
    try {
      const { data, error } = await clientePortal().rpc('portal_login', {
        p_access_code: codigo,
        p_password: clave,
      })

      const fila = data?.[0]
      if (error || !fila) return { ok: false }

      return {
        ok: true,
        sesion: {
          leadId: fila.lead_id,
          nombre: fila.nombre,
          debeCambiarClave: fila.debe_cambiar_clave,
        },
      }
    } catch {
      return { ok: false }
    }
  },

  /**
   * `web.portal_change_password` exige la clave actual y devuelve `false` tanto
   * si no coincide como si el acceso dejó de estar habilitado. Acá no hace
   * falta disimular: la sesión ya está abierta y quien llega hasta esta pantalla
   * es el dueño del expediente.
   */
  async cambiarClave(leadId: string, actual: string, nueva: string): Promise<ResultadoCambioClave> {
    try {
      const { data, error } = await clientePortal().rpc('portal_change_password', {
        p_lead_id: leadId,
        p_current: actual,
        p_new: nueva,
      })

      if (error || data !== true) return { ok: false, motivo: 'clave_actual_incorrecta' }
      return { ok: true }
    } catch {
      return { ok: false, motivo: 'clave_actual_incorrecta' }
    }
  },

  /**
   * Sin `try/catch` que colapse a un valor de fallo: esa regla es específica
   * de `ingresar`/`cambiarClave` (respuestas indistinguibles ante un intento
   * ajeno). Acá la sesión ya está abierta y le pertenece al dueño del
   * expediente, así que un error del RPC o un jsonb con forma inesperada se
   * propagan como excepción — visibles, no una pantalla que renderiza
   * `undefined`.
   */
  async obtenerExpediente(leadId: string): Promise<Expediente> {
    const { data, error } = await clientePortal().rpc('portal_snapshot', { p_lead_id: leadId })
    if (error) throw new Error(`portal_snapshot falló: ${error.message}`)
    return aExpediente(data)
  },

  obtenerArchivoDocumento,
}
