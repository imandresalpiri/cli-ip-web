import { connection } from 'next/server'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { BarraVenta, type CierreVenta } from '@/secciones/global/barra-venta'
import { finDeHoyEnLaPaz } from '@/shared/fecha'

/**
 * La lectura del catálogo (`proximosCierres`) sigue cacheada por horas — no se
 * baja de perfil. Lo único que se saca del prerender estático con
 * `await connection()` es este cálculo de "ahora"/"hoy", que tiene que
 * resolverse en cada request para no hornear un día equivocado en el shell.
 */
export async function BarraVentaConectada() {
  await connection()

  const cierres = (await vehiculoRepositorio.proximosCierres())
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

  const finDeHoyUtc = finDeHoyEnLaPaz(new Date()).toISOString()
  const cierranHoy = cierres.filter((cierre) => cierre.finSubastaUtc <= finDeHoyUtc).length

  return <BarraVenta cierres={cierres} cierranHoy={cierranHoy} />
}
