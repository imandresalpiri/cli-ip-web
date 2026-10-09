export const ORIGENES_VEHICULO = ['usa', 'china', 'oficina'] as const
export type OrigenVehiculo = (typeof ORIGENES_VEHICULO)[number]

/** Los cinco estados de remate de un lote; la función que los deriva es
 * `entities/vehiculo/estado-remate.ts`. El tipo vive acá, como
 * `OrigenVehiculo`, para que `shared/ui` pueda recibirlo sin importar
 * `entities`. */
export const ESTADOS_REMATE = [
  'abierta',
  'sin-fecha',
  'cerrada',
  'stock-oficina',
  'stock-china',
] as const
export type EstadoRemate = (typeof ESTADOS_REMATE)[number]
