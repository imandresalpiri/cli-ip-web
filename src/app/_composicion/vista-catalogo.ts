import type { EstadoUrlCatalogo, VistaCatalogo } from '@/features/catalogo/esquemas/filtros'
import { esDispositivoMovil } from '@/shared/dispositivo'

// El servidor no conoce el viewport: sin `?vista=` en la URL, el default
// depende de `esDispositivoMovil()` (heurística de `user-agent`, no un
// hecho — design/direccion-de-arte.md, `/vehiculos`). Un `?vista=` explícito
// siempre gana, en cualquier pantalla — por eso esto solo corre cuando
// `vista` ya es `null`. Vive en `app/_composicion/` porque `/vehiculos` y
// `/a/[handle]` son sus dos consumidores (`docs/DECISIONES.md`, 2026-09-16).
export async function vistaEfectiva(vista: EstadoUrlCatalogo['vista']): Promise<VistaCatalogo> {
  if (vista) return vista
  return (await esDispositivoMovil()) ? 'rejilla' : 'tabla'
}
