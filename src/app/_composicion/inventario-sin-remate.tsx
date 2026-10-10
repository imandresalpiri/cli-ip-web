import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import { inventarioSinRemate } from '@/entities/vehiculo/inventario-sin-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { InventarioSinRemate } from '@/secciones/home/inventario-sin-remate'
import { etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'

/** Año y transmisión de una unidad en oficina: el dato que la tarjeta
 * compacta pone bajo el título. China lleva su promesa de origen (la pone la
 * tarjeta), así que no recibe detalle. Una transmisión «otra» (`other` en el
 * CRM) no se escribe: suelta, sin su rótulo, «2024 · Otra» no dice nada. */
function detalle(vehiculo: Vehiculo): string | null {
  if (vehiculo.origen !== 'oficina') return null
  const transmision =
    vehiculo.transmision?.trim().toLowerCase() === 'other'
      ? null
      : etiquetaTransmision(vehiculo.transmision)
  const partes = [vehiculo.anio?.toString(), transmision].filter((parte) => parte != null)
  return partes.length > 0 ? partes.join(' · ') : null
}

function aLote(vehiculo: Vehiculo, ahoraMs: number): LoteVehiculo {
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
    // El stock no tiene cierre: ningún badge depende de "ahora", y por eso la
    // sección va en el shell prerenderizado, sin `connection()`.
    badge: null,
    detalle: detalle(vehiculo),
  }
}

/**
 * «Inventario de hoy · sin remate» de la home, con los lotes de la portada
 * cacheada. Reemplaza a «Lotes destacados», que mezclaba subastas y stock y
 * necesitaba la hora por request para sus badges.
 *
 * `excluirId` es el lote en stock que ya presenta la hoja de condición cuando
 * no hay subastas abiertas.
 */
export function InventarioSinRemateConectado({
  stock,
  excluirId,
  ahoraMs,
}: {
  stock: Vehiculo[]
  excluirId: string | undefined
  ahoraMs: number
}) {
  const inventario = inventarioSinRemate(stock, excluirId)

  return (
    <InventarioSinRemate
      lotes={inventario.lotes.map((vehiculo) => aLote(vehiculo, ahoraMs))}
      total={inventario.total}
      deChina={inventario.deChina}
      enOficina={inventario.enOficina}
    />
  )
}
