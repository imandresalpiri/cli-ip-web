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
      p_source: entrada.fuente,
      p_source_path: entrada.rutaOrigen,
      ...(entrada.vehiculoId != null && { p_vehiculo_id: entrada.vehiculoId }),
      ...(entrada.origen != null && { p_origen: entrada.origen }),
      ...(entrada.asesorHandle != null && { p_asesor_handle: entrada.asesorHandle }),
    })

    if (error || !data[0]) {
      throw new Error(`solicitar_asesor falló: ${error?.message ?? 'sin filas'}`)
    }

    const fila = data[0]
    return {
      referencia: fila.ref,
      asesor: fila.asesor_id
        ? {
            id: fila.asesor_id,
            handle: fila.asesor_handle,
            nombre: fila.asesor_nombre,
            avatar: fila.avatar,
            cargo: fila.cargo,
          }
        : null,
      whatsapp: fila.whatsapp,
      mensajePrearmado: fila.mensaje,
      expiraEn: fila.expira_en,
      esDirecto: fila.es_directo,
      esRespaldo: fila.es_respaldo,
    }
  },
}
