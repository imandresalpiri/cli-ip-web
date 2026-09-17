import { connection } from 'next/server'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CierranHoy, type LoteCierraHoy } from '@/secciones/home/cierran-hoy'
import { calcularBadgeCierre, finDeHoyEnLaPaz } from '@/shared/fecha'

/**
 * `proximosCierres` sigue cacheada por horas — solo el corte de "hoy" y el
 * tiempo restante de cada badge se sacan del prerender con `await
 * connection()`, mismo patrón que `barra-venta.tsx`.
 */
export async function CierranHoyConectada() {
  await connection()
  const ahora = new Date()
  const ahoraMs = ahora.getTime()

  const proximos = await vehiculoRepositorio.proximosCierres(10)
  const finDeHoyUtc = finDeHoyEnLaPaz(ahora).toISOString()
  const deHoy = proximos.filter(
    (vehiculo) => vehiculo.finSubastaUtc != null && vehiculo.finSubastaUtc <= finDeHoyUtc,
  )

  if (deHoy.length === 0) return null

  const vehiculos: LoteCierraHoy[] = deHoy.map((vehiculo) => ({
    id: vehiculo.id,
    slug: vehiculo.slug,
    origen: vehiculo.origen,
    titulo: vehiculo.titulo,
    imagen: vehiculo.imagen,
    precioUsd: vehiculo.precioUsd,
    precioHastaUsd: vehiculo.precioHastaUsd,
    ubicacion: vehiculo.ubicacion,
    badge: calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs),
  }))

  return <CierranHoy vehiculos={vehiculos} />
}
