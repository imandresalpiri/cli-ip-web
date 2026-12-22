import { connection } from 'next/server'
import { sinCerradas } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { LotesParecidos } from '@/secciones/ficha-vehiculo/lotes-parecidos'
import { aLoteVehiculo } from './a-lote'

const LIMITE = 4

/**
 * El badge de cierre de cada tarjeta depende de "ahora", así que esta lista
 * no se puede resolver en el shell prerenderizado — mismo patrón que
 * `barra-venta.tsx`. Con esa misma hora se descarta lo que cerró después de
 * guardarse la lectura.
 */
export async function LotesParecidosConectada({
  vehiculo,
  asesorHandle,
}: {
  vehiculo: Vehiculo
  asesorHandle?: string | undefined
}) {
  await connection()
  const ahoraMs = new Date().getTime()

  const filtros = vehiculo.marca
    ? { marca: [vehiculo.marca] }
    : vehiculo.carroceria
      ? { carroceria: [vehiculo.carroceria] }
      : undefined

  const { datos } = await vehiculoRepositorio.listar(filtros)
  const seleccion = sinCerradas(datos, ahoraMs)
    .filter((otro) => otro.id !== vehiculo.id)
    .slice(0, LIMITE)

  if (seleccion.length === 0) return null

  const vehiculos = seleccion.map((otro) => aLoteVehiculo(otro, ahoraMs))

  return <LotesParecidos vehiculos={vehiculos} asesorHandle={asesorHandle} />
}
