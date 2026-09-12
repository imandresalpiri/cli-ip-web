import type { PortalRepositorio } from '@/entities/portal/repositorio'
import type { ResultadoIngreso } from '@/entities/portal/tipos'
import { type Reloj, conPisoDeTiempo } from '@/shared/piso-de-tiempo'
import { EntradaIngreso } from '../esquemas/ingreso'

/**
 * Piso de tiempo de cada intento de ingreso. Tiene que quedar cómodamente por
 * encima del camino más lento —el bcrypt de la base (coste 6, ~6 ms medidos) más
 * la ida y vuelta— para que el más rápido, un código mal formado que ni siquiera
 * sale a la red, tarde exactamente lo mismo. De paso vuelve inviable sondear el
 * espacio de códigos en línea.
 */
export const PISO_INGRESO_MS = 700

export function ingresar(
  repositorio: PortalRepositorio,
  entradaCruda: unknown,
  reloj?: Reloj,
): Promise<ResultadoIngreso> {
  return conPisoDeTiempo(
    PISO_INGRESO_MS,
    async (): Promise<ResultadoIngreso> => {
      const leida = EntradaIngreso.safeParse(entradaCruda)
      if (!leida.success) return { ok: false }
      return repositorio.ingresar(leida.data.codigo, leida.data.clave)
    },
    reloj,
  )
}
