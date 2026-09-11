export type EtapaProceso = {
  numero: string
  titulo: string
  texto: string
}

/**
 * El proceso de compra, en cuatro etapas. Fuente única: la lee tanto
 * `secciones/home/como-funciona.tsx` como la futura página `/como-funciona`,
 * para que las dos descripciones del mismo proceso nunca diverjan.
 */
export const ETAPAS_PROCESO: EtapaProceso[] = [
  {
    numero: '01',
    titulo: 'Elegís el vehículo',
    texto:
      'Subasta en EE. UU., catálogo de China o unidades en oficina. Con el daño, el título y el rango de precio ya publicados.',
  },
  {
    numero: '02',
    titulo: 'Un asesor te acompaña',
    texto:
      'Te contacta la misma persona de punta a punta, con su nombre y su WhatsApp, no un formulario.',
  },
  {
    numero: '03',
    titulo: 'Importamos y trasladamos',
    texto:
      'La mayoría de las unidades llega entre 45 y 70 días desde el remate. El plazo y las condiciones de pago de cada operación se acuerdan por escrito antes de ofertar.',
  },
  {
    numero: '04',
    titulo: 'Seguís el proceso',
    texto:
      'El mismo asesor te informa en qué etapa está tu vehículo, sin que tengas que llamar para preguntar dónde está.',
  },
]
