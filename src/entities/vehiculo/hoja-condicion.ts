import { etiquetaCombustible, etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { calcularBadgeCierre, horaCierreEnLaPaz } from '@/shared/fecha'
import { formatearMontoUsd, formatearPrecioUsd } from '@/shared/precio'
import { ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { estadoRemate } from './estado-remate'
import type { Vehiculo } from './tipos'

/** Cómo se pinta el valor de una celda: texto corrido, o una marca de
 * condición (`si` / `no`) o de título, que llevan fondo propio. */
export type TonoCelda = 'texto' | 'si' | 'no' | 'titulo'

export type CeldaHoja = {
  clave: string
  etiqueta: string
  /** `null` es «Sin dato»: el campo existe para ese origen y vino vacío. */
  valor: string | null
  tono: TonoCelda
}

export type HojaCondicion = {
  /** Origen y, en subasta, la sede: «Subasta EE. UU. · TX - Houston». */
  contexto: string
  /** Año, kilometraje y lo técnico que haya, en una línea; `null` sin nada. */
  meta: string | null
  /** Siempre seis, siempre en el mismo orden para un mismo origen. */
  celdas: CeldaHoja[]
  /** El valor de mercado de la subasta, rotulado; `null` si no hay. */
  referencia: { etiqueta: string; valor: string } | null
  /** Precio puesto en Bolivia (rango o precio único) o «Consultar precio». */
  precio: string
  precioNota: string | null
}

function limpio(valor: string | null): string | null {
  const recortado = valor?.trim()
  return recortado ? recortado : null
}

function unir(partes: (string | null)[]): string | null {
  const presentes = partes.filter((parte) => parte != null)
  return presentes.length > 0 ? presentes.join(' · ') : null
}

function celda(clave: string, etiqueta: string, valor: string | null): CeldaHoja {
  return { clave, etiqueta, valor, tono: 'texto' }
}

/** `textos`: lo que dice la marca cuando el dato es sí y cuando es no. */
function celdaCondicion(
  base: Pick<CeldaHoja, 'clave' | 'etiqueta'>,
  valor: boolean | null,
  textos: { si: string; no: string },
): CeldaHoja {
  if (valor == null) return { ...base, valor: null, tono: 'texto' }
  return valor
    ? { ...base, valor: `✓ ${textos.si}`, tono: 'si' }
    : { ...base, valor: `✕ ${textos.no}`, tono: 'no' }
}

function siONo(valor: boolean | null): string | null {
  return valor == null ? null : valor ? 'Sí' : 'No'
}

function kilometraje(vehiculo: Vehiculo): string | null {
  if (vehiculo.km != null) return `${vehiculo.km.toLocaleString('es-BO')} km`
  // Mismo criterio que el chip «0 km» del catálogo: una unidad nueva de China
  // no trae kilometraje porque no lo tiene, no porque falte.
  if (vehiculo.origen === 'china' && vehiculo.condicion === 'new') return '0 km'
  return null
}

function celdasTecnicas(vehiculo: Vehiculo): CeldaHoja[] {
  return [
    celda('kilometraje', 'Kilometraje', kilometraje(vehiculo)),
    celda('transmision', 'Transmisión', etiquetaTransmision(vehiculo.transmision)),
    celda('combustible', 'Combustible', etiquetaCombustible(vehiculo.combustible)),
    celda('traccion', 'Tracción', limpio(vehiculo.traccion)),
  ]
}

/** Las celdas cambian por origen, nunca dentro de uno: una subasta dice su
 * condición (lo que se publica antes de pujar); una unidad en oficina o de
 * catálogo, su ficha técnica. Lo que falta queda en `null`, no se omite. */
function celdas(vehiculo: Vehiculo): CeldaHoja[] {
  switch (vehiculo.origen) {
    case 'usa':
      return [
        celda('dano-principal', 'Daño principal', limpio(vehiculo.danoPrincipal)),
        celda('dano-secundario', 'Daño secundario', limpio(vehiculo.danoSecundario)),
        {
          clave: 'codigo-titulo',
          etiqueta: 'Código de título',
          valor: limpio(vehiculo.codigoTitulo),
          tono: limpio(vehiculo.codigoTitulo) ? 'titulo' : 'texto',
        },
        celdaCondicion({ clave: 'enciende', etiqueta: 'Enciende y anda' }, vehiculo.enciendeYAnda, {
          si: 'Enciende y anda',
          no: 'No enciende',
        }),
        celdaCondicion({ clave: 'llave', etiqueta: 'Tiene llave' }, vehiculo.tieneLlave, {
          si: 'Con llave',
          no: 'Sin llave',
        }),
        celda('motor', 'Motor', limpio(vehiculo.motor)),
      ]
    case 'oficina':
      return [
        ...celdasTecnicas(vehiculo),
        celda('negociable', 'Negociable', siONo(vehiculo.negociable)),
        celda('permuta', 'Acepta permuta', siONo(vehiculo.aceptaPermuta)),
      ]
    case 'china':
      return [
        ...celdasTecnicas(vehiculo),
        celda('motor', 'Motor', limpio(vehiculo.motor)),
        celda('categoria', 'Categoría', limpio(vehiculo.categoria)),
      ]
  }
}

function contexto(vehiculo: Vehiculo): string {
  const origen = ETIQUETAS_ORIGEN[vehiculo.origen]
  switch (vehiculo.origen) {
    case 'usa':
      return unir([origen, limpio(vehiculo.ubicacion)]) ?? origen
    // La vista solo publica unidades de oficina con `status = 'available'`.
    case 'oficina':
      return `${origen} · Disponible`
    case 'china':
      return vehiculo.condicion === 'new' ? `${origen} · 0 km` : origen
  }
}

function meta(vehiculo: Vehiculo): string | null {
  const anio = vehiculo.anio?.toString() ?? null
  if (vehiculo.origen === 'usa') {
    return unir([
      anio,
      kilometraje(vehiculo),
      etiquetaTransmision(vehiculo.transmision),
      limpio(vehiculo.traccion),
    ])
  }
  return unir([anio, limpio(vehiculo.carroceria), limpio(vehiculo.color)])
}

/**
 * La hoja de condición de un lote, lista para pintar: los mismos campos en el
 * mismo lugar para todos los lotes de un origen
 * (`design/direccion-de-arte.md`, «Home»). Pura.
 *
 * Solo usa campos que `web.vehiculos` publica de verdad
 * (`design/arquitectura-informacion-catalogo.md`, 0.2): sin airbags, sin
 * número de lote y sin VIN. Un dato ausente queda en `null` (la hoja dice
 * «Sin dato»); nunca un guion ni un valor inventado.
 */
export function hojaCondicion(vehiculo: Vehiculo): HojaCondicion {
  return {
    contexto: contexto(vehiculo),
    meta: meta(vehiculo),
    celdas: celdas(vehiculo),
    referencia:
      vehiculo.valorMercadoUsaUsd != null
        ? {
            etiqueta: 'Valor de mercado en EE. UU.',
            valor: formatearMontoUsd(vehiculo.valorMercadoUsaUsd),
          }
        : null,
    precio: formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd),
    precioNota: limpio(vehiculo.precioNota),
  }
}

export type SelloHoja = {
  /** `rojo`: subasta abierta. `verde`: en stock. `neutro`: subasta sin cuenta
   * regresiva (sin fecha o ya cerrada). */
  tono: 'rojo' | 'verde' | 'neutro'
  /** La línea chica: «Cierra hoy», «Cierra dom 11 oct», «En oficina». */
  rotulo: string
  /** La línea grande: el tiempo que falta, la hora de La Paz o la ciudad. */
  valor: string | null
  /** El instante de cierre, para `<time>`; solo en subasta abierta. */
  cierreIso: string | null
  /** `true` cuando `valor` es una hora del día (de La Paz), no un plazo. */
  esHora: boolean
}

/**
 * El sello de la hoja. Una subasta abierta dice «Cierra hoy · 3h 12m» (el
 * mismo cálculo que el badge de cierre, `calcularBadgeCierre`) o, si no
 * cierra hoy, «Cierra dom 11 oct · 01:42» en hora de La Paz. Una unidad en
 * oficina, «En oficina · ciudad»; una de catálogo, «A pedido · China».
 *
 * Pura: la hora llega inyectada. Nunca un contador en cero: una subasta que
 * ya cerró dice «Cerrada», y una sin fecha, «Sin fecha».
 */
export function selloHoja(vehiculo: Vehiculo, ahoraMs: number): SelloHoja {
  const base = { cierreIso: null, esHora: false }
  switch (estadoRemate(vehiculo, ahoraMs)) {
    case 'stock-oficina':
      return { ...base, tono: 'verde', rotulo: 'En oficina', valor: limpio(vehiculo.ubicacion) }
    case 'stock-china':
      return { ...base, tono: 'verde', rotulo: 'A pedido', valor: 'China' }
    case 'sin-fecha':
      return { ...base, tono: 'neutro', rotulo: 'Subasta', valor: 'Sin fecha' }
    case 'cerrada':
      return { ...base, tono: 'neutro', rotulo: 'Subasta', valor: 'Cerrada' }
    case 'abierta': {
      const finMs = new Date(vehiculo.finSubastaUtc ?? '').getTime()
      const cierreIso = new Date(finMs).toISOString()
      const { dia, hora, cierraHoy } = horaCierreEnLaPaz(finMs, ahoraMs)
      if (cierraHoy) {
        const falta = calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)
        return {
          tono: 'rojo',
          rotulo: 'Cierra hoy',
          valor: falta?.texto ?? null,
          cierreIso,
          esHora: false,
        }
      }
      return {
        tono: 'rojo',
        rotulo: `Cierra ${dia === 'Mañana' ? 'mañana' : dia}`,
        valor: hora,
        cierreIso,
        esHora: true,
      }
    }
  }
}
