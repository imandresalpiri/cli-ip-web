import type { OrigenVehiculo } from '@/shared/tipos/dominio'

export type EntradaSolicitud = {
  visitorToken: string
  rutaOrigen: string
  vehiculoId?: string
  origen?: OrigenVehiculo
  asesorHandle?: string
}

export type ResultadoSolicitud = {
  referencia: string
  mensajePrearmado: string
  whatsapp: string
  asesor: { nombre: string; avatar: string | null } | null
  esDirecto: boolean
  esRespaldo: boolean
}

export interface SolicitudRepositorio {
  solicitar(entrada: EntradaSolicitud): Promise<ResultadoSolicitud>
}
