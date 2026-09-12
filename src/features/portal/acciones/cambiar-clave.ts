import type { PortalRepositorio } from '@/entities/portal/repositorio'
import type { MotivoCambioRechazado, ResultadoCambioClave } from '@/entities/portal/tipos'
import { EntradaCambioClave } from '../esquemas/cambio-clave'

/**
 * Sin piso de tiempo, a diferencia del ingreso: acá la sesión ya está abierta y
 * quien llega es el dueño del expediente, así que el tiempo de respuesta no le
 * confirma a nadie de afuera qué códigos existen.
 *
 * El `leadId` lo pone quien llama, y solo puede salir del contenido verificado
 * de la cookie — nunca del formulario.
 */
export async function cambiarClave(
  repositorio: PortalRepositorio,
  leadId: string,
  entradaCruda: unknown,
): Promise<ResultadoCambioClave> {
  const leida = EntradaCambioClave.safeParse(entradaCruda)
  if (!leida.success) {
    return { ok: false, motivo: motivoDelRechazo(leida.error.issues[0]?.path[0]) }
  }
  return repositorio.cambiarClave(leadId, leida.data.actual, leida.data.nueva)
}

function motivoDelRechazo(campo: PropertyKey | undefined): MotivoCambioRechazado {
  if (campo === 'actual') return 'clave_actual_incorrecta'
  if (campo === 'repetida') return 'no_coinciden'
  return 'clave_nueva_invalida'
}
