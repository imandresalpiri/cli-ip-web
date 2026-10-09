import { connection } from 'next/server'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { LotesDestacados, type LoteDestacado } from '@/secciones/home/lotes-destacados'
import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import { calcularBadgeCierre } from '@/shared/fecha'

const LIMITE = 6

/**
 * El badge de cierre de cada tarjeta ("9h 12m") depende de "ahora", así que
 * esta lista no se puede resolver en el shell prerenderizado — mismo patrón
 * que `cierran-hoy.tsx` y `barra-venta.tsx`.
 */
export async function LotesDestacadosConectada({
  vehiculoHeroId,
}: {
  vehiculoHeroId: string | undefined
}) {
  await connection()
  const ahora = new Date()

  const { datos } = await vehiculoRepositorio.listar()
  const seleccion = datos.filter((vehiculo) => vehiculo.id !== vehiculoHeroId).slice(0, LIMITE)

  if (seleccion.length === 0) return null

  const vehiculos: LoteDestacado[] = seleccion.map((vehiculo) => ({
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
    estado: estadoRemate(vehiculo, ahora.getTime()),
    badge: calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahora.getTime()),
  }))

  return <LotesDestacados vehiculos={vehiculos} />
}
