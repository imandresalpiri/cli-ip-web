import type { Evento, EventoRepositorio } from '@/entities/evento/tipos'
import { supabasePublico } from '@/infra/supabase/publico'

export const eventoRepositorio: EventoRepositorio = {
  async registrar(evento: Evento): Promise<void> {
    // Si la analítica falla, la página igual funciona: nunca se propaga el
    // error hacia arriba. Ver .claude/rules/medicion.md.
    try {
      await supabasePublico.schema('web').rpc('registrar_evento', {
        p_visitor_token: evento.visitorToken,
        p_event: evento.tipo,
        p_path: evento.rutaOrigen,
        // Sin vehículo la clave va `undefined`: el cuerpo JSON la omite y la RPC usa su default. Las claves van escritas para que
        // `pnpm contrato:usar` revise sus nombres contra el contrato fijado.
        p_ref_id: evento.vehiculoId ?? undefined,
      })
    } catch {
      // silencio a propósito
    }
  },
}
