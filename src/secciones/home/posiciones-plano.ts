import type { ClaveRotulo } from '@/entities/vehiculo/rotulos-plano'

/** Dónde va cada punto sobre la foto de perfil (en % del ancho y del alto) y
 * de qué lado sale su rótulo: arriba o abajo de la foto, anclado a la
 * izquierda o a la derecha. La guía es una línea vertical del punto al borde
 * de ese lado. */
export type PosicionPunto = {
  x: number
  y: number
  lado: 'arriba' | 'abajo'
  ancla: { izquierda: number } | { derecha: number }
}

type Silueta = 'sedan' | 'suv' | 'pickup'

/** Posiciones fijas por carrocería, no por lote (`design/direccion-de-arte.md`,
 * «Home», Datos). Suponen el vehículo de perfil con la trompa a la derecha,
 * como la maqueta: daño en el paragolpes, título en la puerta, condición en
 * la rueda delantera, precio en la cola. */
const POSICIONES: Record<Silueta, Record<ClaveRotulo, PosicionPunto>> = {
  suv: {
    dano: { x: 93, y: 60, lado: 'arriba', ancla: { derecha: 2 } },
    titulo: { x: 48, y: 44, lado: 'arriba', ancla: { izquierda: 34 } },
    condicion: { x: 80, y: 80, lado: 'abajo', ancla: { derecha: 4 } },
    precio: { x: 9, y: 40, lado: 'abajo', ancla: { izquierda: 1 } },
  },
  sedan: {
    dano: { x: 94, y: 62, lado: 'arriba', ancla: { derecha: 2 } },
    titulo: { x: 50, y: 50, lado: 'arriba', ancla: { izquierda: 34 } },
    condicion: { x: 79, y: 80, lado: 'abajo', ancla: { derecha: 4 } },
    precio: { x: 8, y: 52, lado: 'abajo', ancla: { izquierda: 1 } },
  },
  pickup: {
    dano: { x: 94, y: 58, lado: 'arriba', ancla: { derecha: 2 } },
    titulo: { x: 42, y: 42, lado: 'arriba', ancla: { izquierda: 28 } },
    condicion: { x: 80, y: 80, lado: 'abajo', ancla: { derecha: 4 } },
    precio: { x: 13, y: 50, lado: 'abajo', ancla: { izquierda: 1 } },
  },
}

/** La silueta de una carrocería del CRM (texto libre: «Sedan», «Double Cab»,
 * «Camioneta», «SUV»…). `null` para una moto: ahí los puntos de un auto
 * caerían en el aire, y el plano usa su modo de respaldo. Lo que no se
 * reconoce cae a SUV, la silueta media. */
export function posicionesPorCarroceria(
  carroceria: string | null,
): Record<ClaveRotulo, PosicionPunto> | null {
  const valor = carroceria?.toLowerCase() ?? ''
  if (/moto/u.test(valor)) return null
  if (/sed[aá]n|hatch|coup|auto/u.test(valor)) return POSICIONES.sedan
  if (/cab|pick|camioneta|truck/u.test(valor)) return POSICIONES.pickup
  return POSICIONES.suv
}
