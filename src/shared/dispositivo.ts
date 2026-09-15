import { headers } from 'next/headers'

// Heurística de `user-agent`, no un hecho: un navegador puede mentir, un
// iPad reporta escritorio desde iPadOS 13, y una ventana angosta de
// escritorio no matchea nada de esto. Sirve solo para elegir un punto de
// partida razonable (`vista` por defecto, panel de filtros o drawer en
// `/vehiculos` y `/a/[handle]`) — nunca para negar una función ni para algo
// que dependa de acertar siempre. `?vista=` explícito en la URL manda por
// encima de esto en cualquier pantalla (`esquemas/filtros.ts`).
const PATRON_MOVIL = /Android|iPhone|iPod|Mobile|Windows Phone/i

export async function esDispositivoMovil(): Promise<boolean> {
  const userAgent = (await headers()).get('user-agent') ?? ''
  return PATRON_MOVIL.test(userAgent)
}
