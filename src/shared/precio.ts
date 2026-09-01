// Ajustar el rango de precio es cambiar estas dos constantes y desplegar. Nada
// de base de datos, nada de pantalla de configuración: así lo pidió el negocio.
// Ver docs/DECISIONES.md.
export const MARGEN_INFERIOR = 0.1 // −10 %
export const MARGEN_SUPERIOR = 0.12 // +12 %

export type RangoPrecio = { minimo: number; maximo: number }

function redondearCentena(valor: number): number {
  return Math.round(valor / 100) * 100
}

function formatearMiles(valor: number): string {
  return Math.round(valor)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function calcularRangoPrecio(precio: number): RangoPrecio {
  const minimo = Math.max(0, redondearCentena(precio * (1 - MARGEN_INFERIOR)))
  const maximo = Math.max(minimo, redondearCentena(precio * (1 + MARGEN_SUPERIOR)))
  return { minimo, maximo }
}

export function formatearPrecioUsd(precioUsd: number | null): string {
  if (precioUsd == null || precioUsd <= 0) return 'Consultar precio'
  const { minimo, maximo } = calcularRangoPrecio(precioUsd)
  return `$us ${formatearMiles(minimo)} – ${formatearMiles(maximo)}`
}

export function formatearPrecioBob(precioBob: number | null): string | null {
  if (precioBob == null || precioBob <= 0) return null
  const { minimo, maximo } = calcularRangoPrecio(precioBob)
  return `Bs ${formatearMiles(minimo)} – ${formatearMiles(maximo)}`
}
