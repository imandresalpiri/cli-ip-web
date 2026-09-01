import type { Evento, EventoRepositorio } from '@/entities/evento/tipos'
import { supabasePublico } from '@/infra/supabase/publico'

export const eventoRepositorio: EventoRepositorio = {
  async registrar(evento: Evento): Promise<void> {
    // Si la analítica falla, la página igual funciona: nunca se propaga el
    // error hacia arriba. Ver .claude/rules/medicion.md.
    try {
      await supabasePublico.rpc('registrar_evento', {
        p_visitor_token: evento.visitorToken,
        p_type: evento.tipo,
        p_source_path: evento.rutaOrigen,
        ...(evento.vehiculoId != null && { p_vehicle_id: evento.vehiculoId }),
      })
    } catch {
      // silencio a propósito
    }
  },
}
