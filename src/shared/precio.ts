// Ajustar el rango de precio es cambiar estas dos constantes y desplegar. Nada
// de base de datos, nada de pantalla de configuración: así lo pidió el negocio.
// Ver docs/DECISIONES.md.
export const MARGEN_INFERIOR = 0.1 // −10 %
export const MARGEN_SUPERIOR = 0.12 // +12 %

export type RangoPrecio = { minimo: number; maximo: number }

function redondearCentena(valor: number): number {
  return Math.round(valor / 100) * 100
}

// Exportada para que un input de precio (features/catalogo) muestre el mismo
// separador de miles mientras el visitante escribe, en vez de los dígitos
// crudos que fuerza `<input type="number">`.
export function formatearMiles(valor: number): string {
  return Math.round(valor)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function calcularRangoPrecio(precio: number): RangoPrecio {
  const minimo = Math.max(0, redondearCentena(precio * (1 - MARGEN_INFERIOR)))
  const maximo = Math.max(minimo, redondearCentena(precio * (1 + MARGEN_SUPERIOR)))
  return { minimo, maximo }
}

// `precioHastaUsd` es el techo real del rango que ahora manda el CRM (sellado
// contra fórmula y tipo de cambio): cuando viene, se muestra tal cual, sin el
// margen de `calcularRangoPrecio`, que sigue existiendo solo para el precio
// único de siempre (`precioHastaUsd` NULL — `show_price_ranges` apagado, o un
// vehículo cuyo sello no coincide).
export function formatearPrecioUsd(
  precioUsd: number | null,
  precioHastaUsd?: number | null,
): string {
  if (precioUsd == null || precioUsd <= 0) return 'Consultar precio'
  if (precioHastaUsd != null) {
    return `$us ${formatearMiles(precioUsd)} – ${formatearMiles(precioHastaUsd)}`
  }
  const { minimo, maximo } = calcularRangoPrecio(precioUsd)
  return `$us ${formatearMiles(minimo)} – ${formatearMiles(maximo)}`
}

export function formatearPrecioBob(
  precioBob: number | null,
  precioBobHasta?: number | null,
): string | null {
  if (precioBob == null || precioBob <= 0) return null
  if (precioBobHasta != null) {
    return `Bs ${formatearMiles(precioBob)} – ${formatearMiles(precioBobHasta)}`
  }
  const { minimo, maximo } = calcularRangoPrecio(precioBob)
  return `Bs ${formatearMiles(minimo)} – ${formatearMiles(maximo)}`
}

const FORMATEADOR_MONTO = new Intl.NumberFormat('es-BO')

// Un monto único, no un rango: para datos de la subasta (`valorMercadoUsaUsd`)
// que se muestran etiquetados como lo que son, nunca como si fueran el precio
// del lote (`.claude/rules/precios.md`).
export function formatearMontoUsd(valor: number): string {
  return `$us ${FORMATEADOR_MONTO.format(Math.round(valor))}`
}
