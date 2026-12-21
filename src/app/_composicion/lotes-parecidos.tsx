import { connection } from 'next/server'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { LotesParecidos } from '@/secciones/ficha-vehiculo/lotes-parecidos'
import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import { calcularBadgeCierre } from '@/shared/fecha'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'

const LIMITE = 4

/**
 * El badge de cierre de cada tarjeta depende de "ahora", así que esta lista
 * no se puede resolver en el shell prerenderizado — mismo patrón que
 * `barra-venta.tsx`.
 */
export async function LotesParecidosConectada({
  vehiculo,
  asesorHandle,
}: {
  vehiculo: Vehiculo
  asesorHandle?: string | undefined
}) {
  await connection()
  const ahora = new Date()

  const filtros = vehiculo.marca
    ? { marca: [vehiculo.marca] }
    : vehiculo.carroceria
      ? { carroceria: [vehiculo.carroceria] }
      : undefined

  const { datos } = await vehiculoRepositorio.listar(filtros)
  const seleccion = datos.filter((otro) => otro.id !== vehiculo.id).slice(0, LIMITE)

  if (seleccion.length === 0) return null

  const vehiculos: LoteVehiculo[] = seleccion.map((otro) => ({
    id: otro.id,
    slug: otro.slug,
    origen: otro.origen,
    titulo: otro.titulo,
    imagen: otro.imagen,
    precioUsd: otro.precioUsd,
    precioHastaUsd: otro.precioHastaUsd,
    precioNota: otro.precioNota,
    valorMercadoUsaUsd: otro.valorMercadoUsaUsd,
    condicion: otro.condicion,
    ubicacion: otro.ubicacion,
    enciendeYAnda: otro.enciendeYAnda,
    tieneLlave: otro.tieneLlave,
    estado: estadoRemate(otro, ahora.getTime()),
    badge: calcularBadgeCierre(otro.finSubastaUtc, otro.origen, ahora.getTime()),
  }))

  return <LotesParecidos vehiculos={vehiculos} asesorHandle={asesorHandle} />
}
