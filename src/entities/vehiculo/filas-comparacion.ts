import { etiquetaCombustible, etiquetaTransmision } from '@/shared/etiquetas-tecnicas'
import { calcularBadgeCierre, finDeHoyEnLaPaz } from '@/shared/fecha'
import { formatearMontoUsd, formatearPrecioUsd } from '@/shared/precio'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { ETIQUETAS_ORIGEN } from '@/shared/ui/origen-vehiculo'
import { estadoRemate } from './estado-remate'
import type { Vehiculo } from './tipos'

export const SIN_DATO = 'Sin dato'
export const NO_APLICA = 'No aplica'

/** `valor`: hay algo que mostrar. `no-aplica`: el campo no corresponde a ese
 * lote por su origen (el cierre de un lote de oficina, el daño de uno de
 * China). `sin-dato`: corresponde, pero la base no lo trae. Se dicen distinto
 * porque «no sabemos» y «no existe» no son lo mismo para quien compara
 * (`design/arquitectura-informacion-catalogo.md`, E.1). */
export type TipoCelda = 'valor' | 'no-aplica' | 'sin-dato'

export type CeldaComparacion = {
  texto: string
  tipo: TipoCelda
  /** Subasta que cierra hoy: es lo único que va en rojo en `/comparar`. */
  urgente: boolean
}

export type FilaComparacion = {
  etiqueta: string
  celdas: CeldaComparacion[]
  /** Decide fondo y peso de la fila entera en `/comparar`, nunca contraste de
   * texto (`design/direccion-de-arte.md`, sección del comparador). */
  coincide: boolean
  /** La cifra que ancla su sección (el precio): va en Archivo 700 a
   * `--paso-1`, el resto de la tabla en mono. */
  ancla: boolean
}

export type SeccionComparacion = { titulo: string; filas: FilaComparacion[] }

type Contexto = { ahoraMs: number; finDeHoyMs: number }

type Campo = {
  etiqueta: string
  celda: (vehiculo: Vehiculo, contexto: Contexto) => CeldaComparacion
  ancla?: boolean
}

const CELDA_SIN_DATO: CeldaComparacion = { texto: SIN_DATO, tipo: 'sin-dato', urgente: false }
const CELDA_NO_APLICA: CeldaComparacion = { texto: NO_APLICA, tipo: 'no-aplica', urgente: false }

function conValor(texto: string, urgente = false): CeldaComparacion {
  return { texto, tipo: 'valor', urgente }
}

/** Texto o «Sin dato»: un texto vacío o en blanco es no haber dato. */
function deTexto(texto: string | null): CeldaComparacion {
  const limpio = texto?.trim()
  return limpio ? conValor(limpio) : CELDA_SIN_DATO
}

function deBooleano(valor: boolean | null): CeldaComparacion {
  if (valor == null) return CELDA_SIN_DATO
  return conValor(valor ? 'Sí' : 'No')
}

/** El campo solo existe en los orígenes dados: en los demás es estructuralmente
 * nulo, «No aplica». Dentro de ellos, un vacío es «Sin dato». */
function soloEn(
  origenes: OrigenVehiculo[],
  vehiculo: Vehiculo,
  celda: () => CeldaComparacion,
): CeldaComparacion {
  return origenes.includes(vehiculo.origen) ? celda() : CELDA_NO_APLICA
}

function celdaKilometraje(vehiculo: Vehiculo): CeldaComparacion {
  if (vehiculo.km != null) return conValor(`${vehiculo.km.toLocaleString('es-BO')} km`)
  // Mismo criterio que el chip «0 km» del catálogo: una unidad nueva de China
  // no trae kilometraje porque no lo tiene, no porque falte.
  if (vehiculo.origen === 'china' && vehiculo.condicion === 'new') return conValor('0 km')
  return CELDA_SIN_DATO
}

function celdaEstado(vehiculo: Vehiculo, { ahoraMs, finDeHoyMs }: Contexto): CeldaComparacion {
  switch (estadoRemate(vehiculo, ahoraMs)) {
    case 'abierta': {
      const restante = calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs)?.texto
      if (!restante || vehiculo.finSubastaUtc == null) return CELDA_SIN_DATO
      const cierraHoy = new Date(vehiculo.finSubastaUtc).getTime() <= finDeHoyMs
      return conValor(`Cierra en ${restante}`, cierraHoy)
    }
    case 'sin-fecha':
      return conValor('Sin fecha')
    case 'cerrada':
      return conValor('Cerrada')
    case 'stock-oficina': {
      const ciudad = vehiculo.ubicacion?.trim()
      return conValor(ciudad ? `Disponible en ${ciudad}` : 'Disponible')
    }
    case 'stock-china':
      return conValor('0 km a pedido')
  }
}

const SECCIONES: { titulo: string; campos: Campo[] }[] = [
  {
    titulo: 'Precio',
    campos: [
      {
        etiqueta: 'Puesto en Bolivia',
        ancla: true,
        celda: (v) => conValor(formatearPrecioUsd(v.precioUsd, v.precioHastaUsd)),
      },
      {
        etiqueta: 'Valor de mercado en EE. UU.',
        celda: (v) =>
          soloEn(['usa'], v, () =>
            v.valorMercadoUsaUsd != null
              ? conValor(formatearMontoUsd(v.valorMercadoUsaUsd))
              : CELDA_SIN_DATO,
          ),
      },
      { etiqueta: 'Nota de precio', celda: (v) => deTexto(v.precioNota) },
    ],
  },
  {
    titulo: 'Disponibilidad',
    campos: [
      { etiqueta: 'Origen', celda: (v) => conValor(ETIQUETAS_ORIGEN[v.origen]) },
      { etiqueta: 'Estado', celda: celdaEstado },
      {
        etiqueta: 'Ubicación',
        celda: (v) => soloEn(['usa', 'oficina'], v, () => deTexto(v.ubicacion)),
      },
    ],
  },
  {
    titulo: 'Vehículo',
    campos: [
      { etiqueta: 'Año', celda: (v) => deTexto(v.anio?.toString() ?? null) },
      { etiqueta: 'Kilometraje', celda: celdaKilometraje },
      { etiqueta: 'Transmisión', celda: (v) => deTexto(etiquetaTransmision(v.transmision)) },
      { etiqueta: 'Combustible', celda: (v) => deTexto(etiquetaCombustible(v.combustible)) },
      { etiqueta: 'Tracción', celda: (v) => deTexto(v.traccion) },
      { etiqueta: 'Motor', celda: (v) => deTexto(v.motor) },
    ],
  },
  {
    titulo: 'Condición de subasta',
    campos: [
      {
        etiqueta: 'Daño principal',
        celda: (v) => soloEn(['usa'], v, () => deTexto(v.danoPrincipal)),
      },
      {
        etiqueta: 'Daño secundario',
        celda: (v) => soloEn(['usa'], v, () => deTexto(v.danoSecundario)),
      },
      {
        etiqueta: 'Código de título',
        celda: (v) => soloEn(['usa'], v, () => deTexto(v.codigoTitulo)),
      },
      {
        etiqueta: 'Enciende y anda',
        celda: (v) => soloEn(['usa'], v, () => deBooleano(v.enciendeYAnda)),
      },
      {
        etiqueta: 'Tiene llave',
        celda: (v) => soloEn(['usa'], v, () => deBooleano(v.tieneLlave)),
      },
    ],
  },
]

/**
 * Las secciones de `/comparar`, cada una con sus filas, en orden fijo
 * (`design/arquitectura-informacion-catalogo.md`, E.1).
 *
 * `coincide` es `true` cuando el texto formateado es idéntico en todos los
 * lotes. Una fila se oculta cuando **ningún** lote tiene el dato — todos en
 * «No aplica» o «Sin dato», mezclados o no: ahí no hay nada que comparar y
 * es ruido. Si al menos un lote sí lo tiene, la fila se queda con sus
 * «No aplica» y «Sin dato»: el hueco compara. Una sección sin filas
 * visibles se oculta entera.
 */
export function construirSeccionesComparacion(
  vehiculos: Vehiculo[],
  ahoraMs: number,
): SeccionComparacion[] {
  const contexto: Contexto = {
    ahoraMs,
    finDeHoyMs: finDeHoyEnLaPaz(new Date(ahoraMs)).getTime(),
  }

  return SECCIONES.map(({ titulo, campos }) => ({
    titulo,
    filas: campos
      .map(({ etiqueta, celda, ancla = false }): FilaComparacion => {
        const celdas = vehiculos.map((vehiculo) => celda(vehiculo, contexto))
        return {
          etiqueta,
          celdas,
          coincide: celdas.every((c) => c.texto === celdas[0]?.texto),
          ancla,
        }
      })
      .filter((fila) => fila.celdas.some((c) => c.tipo === 'valor')),
  })).filter((seccion) => seccion.filas.length > 0)
}
