import { connection } from 'next/server'
import { elegirAlternativas } from '@/entities/vehiculo/alternativas'
import { estaCerrada } from '@/entities/vehiculo/estado-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { FichaNoDisponible } from '@/secciones/ficha-vehiculo/ficha-no-disponible'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import { aLoteVehiculo } from './a-lote'
import { BotonContactarFicha } from './boton-contactar-ficha'

export function esOrigenValido(valor: string): valor is OrigenVehiculo {
  return (ORIGENES_VEHICULO as readonly string[]).includes(valor)
}

/**
 * La ficha de un vehículo que se puede mostrar, o `null`: no existe, se
 * retiró, el origen no es uno de los tres, o su subasta ya cerró. La lectura
 * cacheada puede traer un lote que cerró después de guardarse, por eso se
 * vuelve a mirar con la hora de este momento.
 */
export async function leerFichaDisponible(origen: string, slug: string): Promise<Vehiculo | null> {
  if (!esOrigenValido(origen)) return null
  await connection()
  const vehiculo = await vehiculoRepositorio.porSlug(origen, slug)
  return vehiculo && !estaCerrada(vehiculo, Date.now()) ? vehiculo : null
}

/** El vehículo que pidió el enlace sólo importa para saber de dónde vino el
 * contacto: lo escribe cualquiera, así que sólo viaja si tiene forma de slug. */
const FORMA_SLUG = /^[a-z0-9-]{1,120}$/u

export function rutaOrigenDeEnlace(origen: string, slug: string): string {
  return esOrigenValido(origen) && FORMA_SLUG.test(slug)
    ? `/vehiculos/${origen}/${slug}`
    : '/vehiculos'
}

/** La página de un enlace viejo: hasta seis vehículos disponibles —una sola
 * lectura, la primera página del catálogo por cierre— y el contacto. */
export async function FichaNoDisponibleConectada({
  origen,
  slug,
  asesor,
}: {
  origen: string
  slug: string
  asesor: { nombre: string; handle: string } | null
}) {
  await connection()
  const ahoraMs = new Date().getTime()
  const { datos } = await vehiculoRepositorio.listar(undefined, { pagina: 1, orden: 'cierre' })
  const vehiculos = elegirAlternativas(datos, ahoraMs).map((vehiculo) =>
    aLoteVehiculo(vehiculo, ahoraMs),
  )

  return (
    <FichaNoDisponible
      vehiculos={vehiculos}
      asesorHandle={asesor?.handle}
      botonContacto={
        <BotonContactarFicha rutaOrigen={rutaOrigenDeEnlace(origen, slug)} asesor={asesor} />
      }
    />
  )
}
