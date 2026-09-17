import { calcularBadgeCierre } from '@/shared/fecha'
import { formatearPrecioUsd } from '@/shared/precio'
import type { Vehiculo } from './tipos'

const SIN_DATO = '—'

// Copy de esta pantalla, no contrato de dominio — mismo criterio que
// `tabla-vehiculos.tsx` y `panel-accion.tsx`, que la duplican en vez de
// importarla de otra `secciones/` (el lint de capas no lo permite).
const ETIQUETAS_ORIGEN: Record<Vehiculo['origen'], string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'Oficina',
}

function textoBooleano(valor: boolean | null): string {
  if (valor == null) return SIN_DATO
  return valor ? 'Sí' : 'No'
}

function textoKilometraje(km: number | null): string {
  return km != null ? `${km.toLocaleString('es-BO')} km` : SIN_DATO
}

function textoFotosPublicadas(imagenes: string[]): string {
  return `${imagenes.length.toString()} foto${imagenes.length === 1 ? '' : 's'}`
}

export type FilaComparacion = {
  etiqueta: string
  valores: string[]
  /** Decide fondo y peso de la fila entera en `/comparar`, nunca contraste de
   * texto (`design/direccion-de-arte.md`, sección del comparador). */
  coincide: boolean
}

type CampoComparacion = {
  etiqueta: string
  valor: (vehiculo: Vehiculo, ahoraMs: number) => string
}

// Orden fijo de `design/direccion-de-arte.md`: doce filas, ni una más.
const CAMPOS: CampoComparacion[] = [
  { etiqueta: 'Origen', valor: (v) => ETIQUETAS_ORIGEN[v.origen] },
  { etiqueta: 'Año', valor: (v) => v.anio?.toString() ?? SIN_DATO },
  { etiqueta: 'Kilometraje', valor: (v) => textoKilometraje(v.km) },
  { etiqueta: 'Daño principal', valor: (v) => v.danoPrincipal ?? SIN_DATO },
  { etiqueta: 'Daño secundario', valor: (v) => v.danoSecundario ?? SIN_DATO },
  { etiqueta: 'Código de título', valor: (v) => v.codigoTitulo ?? SIN_DATO },
  { etiqueta: 'Enciende y anda', valor: (v) => textoBooleano(v.enciendeYAnda) },
  { etiqueta: 'Tiene llave', valor: (v) => textoBooleano(v.tieneLlave) },
  { etiqueta: 'Ubicación', valor: (v) => v.ubicacion ?? SIN_DATO },
  {
    etiqueta: 'Cierre del lote',
    valor: (v, ahoraMs) =>
      calcularBadgeCierre(v.finSubastaUtc, v.origen, ahoraMs)?.texto ?? SIN_DATO,
  },
  { etiqueta: 'Fotos publicadas', valor: (v) => textoFotosPublicadas(v.imagenes) },
  {
    etiqueta: 'Rango puesto en Bolivia',
    valor: (v) => formatearPrecioUsd(v.precioUsd, v.precioHastaUsd),
  },
]

/**
 * Las doce filas de `/comparar`, en orden fijo, salvo las que se ocultan.
 * `coincide` es `true` cuando el valor formateado es idéntico en todos los
 * lotes — incluido el caso en que todos muestran `—` por falta de dato: eso
 * también es una coincidencia real, no una ausencia que haya que esconder
 * (`design/direccion-de-arte.md`). Una fila se oculta solo cuando **ninguna**
 * columna tiene el dato (todas en `—`): ahí no hay nada que comparar y es
 * ruido. Si al menos una columna sí lo tiene, la fila se queda con sus `—` —
 * ahí el hueco compara.
 */
export function construirFilasComparacion(
  vehiculos: Vehiculo[],
  ahoraMs: number,
): FilaComparacion[] {
  return CAMPOS.map(({ etiqueta, valor }) => {
    const valores = vehiculos.map((vehiculo) => valor(vehiculo, ahoraMs))
    return { etiqueta, valores, coincide: valores.every((v) => v === valores[0]) }
  }).filter((fila) => fila.valores.some((valor) => valor !== SIN_DATO))
}
