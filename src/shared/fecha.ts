import type { OrigenVehiculo } from '@/shared/tipos/dominio'

// `timeZone: 'UTC'` es obligatorio, no cosmético: una fecha pura ("2019-03-01")
// se ancla a medianoche UTC, y sin fijar la zona del formateador el resultado
// puede caer en el mes anterior según dónde corra el proceso. Con
// `cacheComponents: true` el resultado tiene que ser el mismo sin importar
// dónde se genere el build.
const FORMATEADOR = new Intl.DateTimeFormat('es-BO', {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

export function formatearDesde(fecha: string | null): string | null {
  if (fecha == null) return null
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return null
  return FORMATEADOR.format(valor)
}

const FORMATEADOR_LEGAL = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * Fecha completa para las páginas legales — «10 de septiembre de 2026». Recibe
 * una fecha fija que quien redacta escribe a mano cada vez que el copy cambia,
 * nunca `new Date()`: eso rompe el shell prerenderizado con `cacheComponents`.
 */
export function formatearFechaLegal(fecha: string): string {
  return FORMATEADOR_LEGAL.format(new Date(fecha))
}

// UTC−4 fijo, sin horario de verano (Bolivia no lo usa). No usar `Intl` con
// `timeZone: 'America/La_Paz'` ni la zona del runtime: el resultado tiene que
// ser el mismo sin importar dónde corra el proceso que llama a esta función.
const OFFSET_LA_PAZ_MS = 4 * 60 * 60 * 1000

/**
 * El instante (en UTC) que marca las 23:59:59.999 de "hoy" en La Paz, dado un
 * `ahora` en UTC. Pura: quien la llama decide qué es "ahora" — así se puede
 * usar de forma segura del lado del servidor, detrás de `'use cache'` o de
 * `await connection()`, sin que esta función misma toque `new Date()`.
 */
export function finDeHoyEnLaPaz(ahora: Date): Date {
  const local = new Date(ahora.getTime() - OFFSET_LA_PAZ_MS)
  const finLocalMs = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
    23,
    59,
    59,
    999,
  )
  return new Date(finLocalMs + OFFSET_LA_PAZ_MS)
}

const UN_DIA_EN_MS = 86_400_000
const UNA_HORA_EN_MS = 3_600_000
const UN_MINUTO_EN_MS = 60_000

const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] as const
const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const

export type HoraCierre = {
  /** «14:30», reloj de 24 horas de La Paz. */
  hora: string
  /** «Hoy», «Mañana» o «sáb 11 oct». */
  dia: string
  cierraHoy: boolean
}

/**
 * La hora de cierre de una subasta como la lee alguien en Bolivia: el día
 * («Hoy», «Mañana» o la fecha corta) y la hora de La Paz. Pura y con el mismo
 * UTC−4 fijo que `finDeHoyEnLaPaz`: «hoy» es el día de La Paz, no el de UTC
 * ni el de la máquina que renderiza.
 */
export function horaCierreEnLaPaz(finMs: number, ahoraMs: number): HoraCierre {
  const local = new Date(finMs - OFFSET_LA_PAZ_MS)
  const dias =
    Math.floor((finMs - OFFSET_LA_PAZ_MS) / UN_DIA_EN_MS) -
    Math.floor((ahoraMs - OFFSET_LA_PAZ_MS) / UN_DIA_EN_MS)
  const dos = (n: number) => n.toString().padStart(2, '0')

  let dia: string
  if (dias === 0) dia = 'Hoy'
  else if (dias === 1) dia = 'Mañana'
  else {
    dia = `${DIAS_CORTOS[local.getUTCDay()] ?? ''} ${local.getUTCDate().toString()} ${MESES_CORTOS[local.getUTCMonth()] ?? ''}`
  }

  return {
    hora: `${dos(local.getUTCHours())}:${dos(local.getUTCMinutes())}`,
    dia,
    cierraHoy: dias === 0,
  }
}

/**
 * El desglose d/h/m de un tiempo restante, sin sufijo — cada pantalla que lo
 * usa (cuenta regresiva de la ficha, barra de venta) le agrega el suyo.
 * `null` cuando ya venció: cada pantalla decide qué mostrar en ese caso, esta
 * función no inventa un texto genérico de "vencido".
 */
export function formatearTiempoRestante(restanteMs: number): string | null {
  if (restanteMs <= 0) return null
  const dias = Math.floor(restanteMs / UN_DIA_EN_MS)
  const horas = Math.floor((restanteMs % UN_DIA_EN_MS) / UNA_HORA_EN_MS)
  const minutos = Math.floor((restanteMs % UNA_HORA_EN_MS) / UN_MINUTO_EN_MS)
  if (dias > 0) return `${dias.toString()}d ${horas.toString()}h`
  if (horas > 0) return `${horas.toString()}h ${minutos.toString()}m`
  return `${minutos.toString()}m`
}

/**
 * El primero de una lista ordenada ascendente cuyo cierre sigue en el futuro,
 * o `null` si ya vencieron todos. Recibe `ahoraMs` en vez de calcularlo: el
 * servidor manda varios candidatos porque su propia lectura puede tener hasta
 * una hora de antigüedad (`cacheLife('minutes')`), y es el cliente quien sabe
 * qué hora es de verdad al momento de montar.
 */
export function seleccionarCierreVigente<T extends { finSubastaUtc: string }>(
  cierres: T[],
  ahoraMs: number,
): T | null {
  return cierres.find((cierre) => new Date(cierre.finSubastaUtc).getTime() > ahoraMs) ?? null
}

export type BadgeCierre = { urgente: boolean; texto: string }

/**
 * El badge de cierre de la tira "Cierran hoy" y de la rejilla de destacados
 * («El truco» en design/direccion-de-arte.md): tiempo restante en rojo
 * cuando hay `finSubastaUtc` futuro, o el texto fijo de "sin remate" según el
 * origen cuando no lo hay. `null` cuando el cierre ya pasó — nunca un
 * contador en cero, se omite el badge entero.
 */
export function calcularBadgeCierre(
  finSubastaUtc: string | null,
  origen: OrigenVehiculo,
  ahoraMs: number,
): BadgeCierre | null {
  if (finSubastaUtc == null) {
    return { urgente: false, texto: origen === 'usa' ? 'Sin fecha' : 'Stock' }
  }
  const texto = formatearTiempoRestante(new Date(finSubastaUtc).getTime() - ahoraMs)
  return texto ? { urgente: true, texto } : null
}
