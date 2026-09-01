import type { OrigenVehiculo } from '@/shared/tipos/dominio'

export const FUENTES_SOLICITUD = [
  'boton_general',
  'ficha_vehiculo',
  'perfil_asesor',
  'listado',
  'guia',
  'portal_cliente',
] as const

export type FuenteSolicitud = (typeof FUENTES_SOLICITUD)[number]

export type EntradaSolicitud = {
  visitorToken: string
  fuente: FuenteSolicitud
  rutaOrigen: string
  vehiculoId?: string
  origen?: OrigenVehiculo
  asesorHandle?: string
}

export type ResultadoSolicitud = {
  referencia: string | null
  asesor: {
    id: string
    handle: string
    nombre: string
    avatar: string | null
    cargo: string | null
  } | null
  whatsapp: string
  mensajePrearmado: string
  expiraEn: string | null
  esDirecto: boolean
  esRespaldo: boolean
}

export interface SolicitudRepositorio {
  solicitar(entrada: EntradaSolicitud): Promise<ResultadoSolicitud>
}
