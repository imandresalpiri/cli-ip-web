import { connection } from 'next/server'
import { sinCerradas } from '@/entities/vehiculo/estado-remate'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { BarraVenta, type CierreVenta } from '@/secciones/global/barra-venta'
import { finDeHoyEnLaPaz } from '@/shared/fecha'

/**
 * La lectura del catálogo (`proximosCierres`) está cacheada por minutos. Lo
 * que se saca del prerender estático con `await connection()` es el cálculo de
 * "ahora"/"hoy" —que tiene que resolverse en cada request para no hornear un
 * día equivocado en el shell— y el descarte de lo que cerró después de
 * guardarse la lectura (`docs/DECISIONES.md`, 2026-12-22).
 */
export async function BarraVentaConectada() {
  await connection()
  const ahoraMs = new Date().getTime()

  const cierres = sinCerradas(await vehiculoRepositorio.proximosCierres(), ahoraMs)
    .filter(
      (vehiculo): vehiculo is typeof vehiculo & { finSubastaUtc: string } =>
        vehiculo.finSubastaUtc != null,
    )
    .map((vehiculo): CierreVenta => ({
      finSubastaUtc: vehiculo.finSubastaUtc,
      ubicacion: vehiculo.ubicacion,
      fechaSubasta: vehiculo.fechaSubasta,
    }))

  if (cierres.length === 0) return null

  const finDeHoyUtc = finDeHoyEnLaPaz(new Date(ahoraMs)).toISOString()
  const cierranHoy = cierres.filter((cierre) => cierre.finSubastaUtc <= finDeHoyUtc).length

  return <BarraVenta cierres={cierres} cierranHoy={cierranHoy} />
}
