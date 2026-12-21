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
   * por el mismo `{ ok: false }`, y ninguna de las dos se loguea: son
   * resultado de AUTORIZACIÓN, no un fallo — igual que
   * `infra/supabase/portal/documentos.ts` con `portal_document_path`.
   *
   * Un error del RPC que **no** sea 42501, o una excepción —el `catch` cubre
   * el corte de red y el throw de `clientePortal()` cuando falta
   * `SUPABASE_SERVICE_ROLE_KEY`— es un fallo de INFRAESTRUCTURA: el navegador
   * ve el mismo `{ ok: false }` de siempre, pero queda en `console.error` sin
   * el `codigo` ni la `clave`. Sin esto, un sitio mal configurado le dice a
   * todos los clientes «el código o la clave no coinciden», para siempre, sin
   * dejar rastro.
   */
  async ingresar(codigo: string, clave: string): Promise<ResultadoIngreso> {
    try {
      const { data, error } = await clientePortal().schema('web').rpc('portal_login', {
        p_access_code: codigo,
        p_password: clave,
      })

      if (error) {
        if (error.code !== '42501') console.error('portal: portal_login falló', { error })
        return { ok: false }
      }

      const fila = data[0]
      if (!fila) return { ok: false }

      return {
        ok: true,
        sesion: {
          leadId: fila.lead_id,
          nombre: fila.nombre,
          debeCambiarClave: fila.debe_cambiar_clave,
        },
      }
    } catch (excepcion) {
      console.error('portal: excepción al ingresar', { excepcion })
      return { ok: false }
    }
  },

  /**
   * `web.portal_change_password` exige la clave actual y devuelve `false` tanto
   * si no coincide como si el acceso dejó de estar habilitado. Acá no hace
   * falta disimular ese caso: la sesión ya está abierta y quien llega hasta
   * esta pantalla es el dueño del expediente, así que `data !== true` es un
   * resultado de AUTORIZACIÓN de lo más normal —clave actual mal tipeada— y no
   * se loguea.
   *
   * Un error del RPC o una excepción sí son un fallo de INFRAESTRUCTURA —mismo
   * criterio que `ingresar()`, arriba— y quedan en `console.error` sin las
   * claves.
   */
  async cambiarClave(leadId: string, actual: string, nueva: string): Promise<ResultadoCambioClave> {
    try {
      const { data, error } = await clientePortal().schema('web').rpc('portal_change_password', {
        p_lead_id: leadId,
        p_current: actual,
        p_new: nueva,
      })

      if (error) {
        console.error('portal: portal_change_password falló', { leadId, error })
        return { ok: false, motivo: 'clave_actual_incorrecta' }
      }
      if (data !== true) return { ok: false, motivo: 'clave_actual_incorrecta' }
      return { ok: true }
    } catch (excepcion) {
      console.error('portal: excepción al cambiar la clave', { leadId, excepcion })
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
    const { data, error } = await clientePortal()
      .schema('web')
      .rpc('portal_snapshot', { p_lead_id: leadId })
    if (error) throw new Error(`portal_snapshot falló: ${error.message}`)
    return aExpediente(data)
  },

  obtenerArchivoDocumento,
}
