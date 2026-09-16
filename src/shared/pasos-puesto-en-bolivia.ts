export type PasoPuestoEnBolivia = {
  titulo: string
  texto: string
}

/**
 * Los cuatro pasos de «¿Qué incluye puesto en Bolivia?», al pie de
 * `/vehiculos` (`design/direccion-de-arte.md`). Copy fijo, sin ningún dato
 * que el dueño no haya confirmado: cero números, cero porcentajes, cero
 * plazos, cero cantidad de pasos de aduana — mismo criterio que
 * `promesa-origen.ts`.
 */
export const PASOS_PUESTO_EN_BOLIVIA: PasoPuestoEnBolivia[] = [
  {
    titulo: 'Precio en origen',
    texto:
      'Lo que el vehículo cuesta donde lo compramos: subasta en EE. UU., catálogo en China o ya nacionalizado en nuestra oficina.',
  },
  {
    titulo: 'Flete y seguro',
    texto: 'El traslado del vehículo hasta Bolivia y la póliza que lo cubre durante el viaje.',
  },
  {
    titulo: 'Impuestos e internación',
    texto: 'Lo que exige el Estado boliviano para nacionalizar el vehículo.',
  },
  {
    titulo: 'Trámites y placa',
    texto: 'La documentación para que el vehículo quede a tu nombre y circulando con placa.',
  },
]
