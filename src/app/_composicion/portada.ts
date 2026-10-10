import { cacheLife, cacheTag } from 'next/cache'
import { type PortadaRemate, elegirPortada } from '@/entities/vehiculo/portada-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'

export type PortadaHome = PortadaRemate<Vehiculo> & {
  /** El "ahora" con el que se eligió todo esto. Viaja al reloj de la franja
   * para que su primer render (servidor e hidratación) sea el mismo. */
  ahoraMs: number
}

/**
 * La primera mitad de la home sale de una sola elección, hecha dentro del
 * caché y no por request: así hero, plano y franja siguen en el shell
 * prerenderizado (el LCP no espera a ningún `connection()`).
 *
 * `Date.now()` es seguro acá por lo mismo que en `proximosCierres`: la
 * función entera está detrás de `'use cache'`. El perfil es `'minutes'` (se
 * regenera al minuto, vence a la hora) y no `'hours'` como la lectura: con
 * una hora de antigüedad el conteo del hero podría hablar de una subasta que
 * ya cerró. El reloj nunca depende de esta antigüedad: recibe los instantes
 * absolutos de cierre y salta al siguiente en el cliente. `docs/DECISIONES.md`,
 * 2026-10-09.
 */
export async function portadaHome(): Promise<PortadaHome> {
  'use cache'
  cacheTag('catalogo')
  cacheLife('minutes')

  const { datos } = await vehiculoRepositorio.listar()
  const ahoraMs = Date.now()
  return { ...elegirPortada(datos, ahoraMs), ahoraMs }
}
