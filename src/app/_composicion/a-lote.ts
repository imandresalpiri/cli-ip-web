import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre } from '@/shared/fecha'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'

/** La tarjeta de siempre de un vehículo, con su estado y su badge de cierre a
 * la hora de quien dibuja. Depende de `ahoraMs`: la llaman rutas que ya
 * resolvieron `connection()`. */
export function aLoteVehiculo(vehiculo: Vehiculo, ahoraMs: number): LoteVehiculo {
  return {
    id: vehiculo.id,
    slug: vehiculo.slug,
    origen: vehiculo.origen,
    titulo: vehiculo.titulo,
    imagen: vehiculo.imagen,
    precioUsd: vehiculo.precioUsd,
    precioHastaUsd: vehiculo.precioHastaUsd,
    precioNota: vehiculo.precioNota,
    valorMercadoUsaUsd: vehiculo.valorMercadoUsaUsd,
    condicion: vehiculo.condicion,
    ubicacion: vehiculo.ubicacion,
    enciendeYAnda: vehiculo.enciendeYAnda,
    tieneLlave: vehiculo.tieneLlave,
    estado: estadoRemate(vehiculo, ahoraMs),
    badge: calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs),
  }
}
