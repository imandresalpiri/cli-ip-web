import type {
  EntradaSolicitud,
  ResultadoSolicitud,
  SolicitudRepositorio,
} from '@/entities/solicitud/tipos'
import { supabasePublico } from '@/infra/supabase/publico'

export const solicitudRepositorio: SolicitudRepositorio = {
  async solicitar(entrada: EntradaSolicitud): Promise<ResultadoSolicitud> {
    const { data, error } = await supabasePublico.rpc('solicitar_asesor', {
      p_visitor_token: entrada.visitorToken,
      p_source_path: entrada.rutaOrigen,
      ...(entrada.vehiculoId != null && { p_vehicle_id: entrada.vehiculoId }),
      ...(entrada.origen != null && { p_origin: entrada.origen }),
      ...(entrada.asesorHandle != null && { p_asesor_handle: entrada.asesorHandle }),
    })

    if (error || !data[0]) {
      throw new Error(`solicitar_asesor falló: ${error?.message ?? 'sin filas'}`)
    }

    const fila = data[0]
    return {
      referencia: fila.referencia,
      mensajePrearmado: fila.mensaje_prearmado,
      whatsapp: fila.whatsapp,
      asesor: fila.asesor_nombre
        ? { nombre: fila.asesor_nombre, avatar: fila.asesor_avatar }
        : null,
      esDirecto: fila.es_directo,
      esRespaldo: fila.es_respaldo,
    }
  },
}
