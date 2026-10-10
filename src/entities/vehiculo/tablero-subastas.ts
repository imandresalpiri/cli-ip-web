import { finDeHoyEnLaPaz, horaCierreEnLaPaz } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import { estadoRemate } from './estado-remate'
import type { Vehiculo } from './tipos'

/** Filas que muestra el tablero «Subastas abiertas» de la home. Con más, la
 * sección enlaza al catálogo en vez de crecer. */
export const MAX_FILAS_TABLERO = 8

export type CondicionTablero = {
  estado: 'si' | 'no' | 'sin-dato'
  /** Lo que se lee, con su marca: la condición nunca se dice solo con color. */
  texto: string
}

export type FilaTablero = {
  id: string
  origen: Vehiculo['origen']
  slug: string
  titulo: string
  /** Año y sede de la subasta, lo que haya; `null` si no hay ninguno. */
  detalle: string | null
  cierreIso: string
  hora: string
  dia: string
  cierraHoy: boolean
  /** `null` es «Sin dato»: el campo existe en subasta y vino vacío. */
  dano: string | null
  codigoTitulo: string | null
  /** Enciende y llave. Sin ninguno de los dos datos, un solo «Sin dato». */
  condiciones: CondicionTablero[]
  precio: string
}

export type TableroSubastas = {
  filas: FilaTablero[]
  /** Todas las subastas abiertas, no solo las que entran en el tablero. */
  total: number
  cierranHoy: number
  hayMas: boolean
}

function limpio(valor: string | null): string | null {
  const recortado = valor?.trim()
  return recortado ? recortado : null
}

function condicion(
  valor: boolean | null,
  si: string,
  no: string,
  sinDato: string,
): CondicionTablero {
  if (valor == null) return { estado: 'sin-dato', texto: sinDato }
  return valor ? { estado: 'si', texto: `✓ ${si}` } : { estado: 'no', texto: `✕ ${no}` }
}

function condiciones(vehiculo: Vehiculo): CondicionTablero[] {
  if (vehiculo.enciendeYAnda == null && vehiculo.tieneLlave == null) {
    return [{ estado: 'sin-dato', texto: 'Sin dato' }]
  }
  return [
    condicion(vehiculo.enciendeYAnda, 'Anda', 'No enciende', 'Anda: sin dato'),
    condicion(vehiculo.tieneLlave, 'Llave', 'Sin llave', 'Llave: sin dato'),
  ]
}

/**
 * El tablero «Subastas abiertas» de la home: las subastas `abierta` por
 * cierre ascendente, hasta `MAX_FILAS_TABLERO`, con la hora de cierre en La
 * Paz y cada dato ya redactado. La primera fila es la del reloj.
 *
 * Pura: la hora llega inyectada. Un dato de subasta ausente queda en `null`
 * (el componente dice «Sin dato»); nunca un guion ni un valor inventado. El
 * número de lote no se publica (`docs/DECISIONES.md`, 2026-09-14).
 */
export function tableroSubastas(lotes: readonly Vehiculo[], ahoraMs: number): TableroSubastas {
  const abiertas = lotes
    .flatMap((vehiculo) =>
      vehiculo.finSubastaUtc != null && estadoRemate(vehiculo, ahoraMs) === 'abierta'
        ? [{ vehiculo, finMs: new Date(vehiculo.finSubastaUtc).getTime() }]
        : [],
    )
    .sort((a, b) => a.finMs - b.finMs)

  const finDeHoyMs = finDeHoyEnLaPaz(new Date(ahoraMs)).getTime()

  const filas = abiertas.slice(0, MAX_FILAS_TABLERO).map(({ vehiculo, finMs }): FilaTablero => {
    const detalle = [vehiculo.anio?.toString() ?? null, limpio(vehiculo.ubicacion)]
      .filter((parte) => parte != null)
      .join(' · ')
    return {
      id: vehiculo.id,
      origen: vehiculo.origen,
      slug: vehiculo.slug,
      titulo: vehiculo.titulo,
      detalle: detalle === '' ? null : detalle,
      cierreIso: new Date(finMs).toISOString(),
      ...horaCierreEnLaPaz(finMs, ahoraMs),
      dano: limpio(vehiculo.danoPrincipal),
      codigoTitulo: limpio(vehiculo.codigoTitulo),
      condiciones: condiciones(vehiculo),
      precio: formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd),
    }
  })

  return {
    filas,
    total: abiertas.length,
    cierranHoy: abiertas.filter(({ finMs }) => finMs <= finDeHoyMs).length,
    hayMas: abiertas.length > MAX_FILAS_TABLERO,
  }
}
