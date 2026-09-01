export const ORIGENES_VEHICULO = ['usa', 'china', 'oficina'] as const
export type OrigenVehiculo = (typeof ORIGENES_VEHICULO)[number]
