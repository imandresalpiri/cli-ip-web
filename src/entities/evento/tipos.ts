export const EVENTOS_VALIDOS = [
  'page_view',
  'vehiculo_view',
  'contacto_click',
  'guia_view',
  'filtro_uso',
  'asesor_view',
] as const

export type TipoEvento = (typeof EVENTOS_VALIDOS)[number]

export type Evento = {
  tipo: TipoEvento
  visitorToken: string
  rutaOrigen: string
  vehiculoId?: string
}

export interface EventoRepositorio {
  registrar(evento: Evento): Promise<void>
}
