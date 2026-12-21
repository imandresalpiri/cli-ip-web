import type { AsesorRepositorio } from '@/entities/asesor/repositorio'
import type { Asesor } from '@/entities/asesor/tipos'
import { handleDeParametro } from '../esquemas/solicitar-asesor'

/**
 * El asesor de una ficha abierta con `?asesor=<handle>`. `null` —la ficha va a
 * la cola, sin aviso— si el parámetro falta o no tiene forma de handle, o si
 * el repositorio no lo publica (no existe, está despublicado o no tiene
 * WhatsApp): los tres casos se ven igual, para no delatar a nadie.
 */
export async function resolverAsesorDeFicha(
  parametro: string | string[] | undefined,
  asesores: Pick<AsesorRepositorio, 'porHandle'>,
): Promise<Asesor | null> {
  const handle = handleDeParametro(parametro)
  return handle ? asesores.porHandle(handle) : null
}
