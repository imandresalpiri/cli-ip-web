// El único lugar que decide cómo se ve un precio. Dos fuentes, por este orden:
//
// 1. El CRM. `web.vehiculos` publica `precio_usd` (piso) y `precio_hasta_usd`
//    (techo), y lo mismo en bolivianos. El rango se configura en el CRM por
//    origen («Holgura del rango», en /configuracion/sitio-web); con holgura 0
//    el techo es igual al piso y el sitio muestra UN precio, no un rango.
// 2. El respaldo de abajo, −10 % / +12 %, solo cuando el techo viene NULL: es
//    lo que rige mientras `web_settings.show_price_ranges` esté apagado, o
//    para un vehículo cuyo sello no coincide. Ajustarlo es editar estas dos
//    constantes y desplegar.
//
// Ver docs/DECISIONES.md (2026-10-10, que revierte la del 2026-09-01).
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

// `techo` es el techo que publica el CRM. Con `techo` mayor que el piso, el
// rango tal cual, sin margen. Con `techo` igual al piso, el CRM publicó un
// precio único: un solo número. Con `techo` menor que el piso (dato inválido)
// se pinta el piso solo, nunca un rango invertido. Con `techo` NULL, el
// respaldo de `calcularRangoPrecio`. La comparación es sobre los valores ya
// redondeados al entero: lo que se compara es lo que se vería escrito.
function formatearConTecho(
  prefijo: string,
  piso: number,
  techo: number | null | undefined,
): string {
  if (techo == null) {
    const { minimo, maximo } = calcularRangoPrecio(piso)
    return `${prefijo} ${formatearMiles(minimo)} – ${formatearMiles(maximo)}`
  }
  const desde = Math.round(piso)
  const hasta = Math.round(techo)
  if (hasta > desde) return `${prefijo} ${formatearMiles(desde)} – ${formatearMiles(hasta)}`
  return `${prefijo} ${formatearMiles(desde)}`
}

export function formatearPrecioUsd(
  precioUsd: number | null,
  precioHastaUsd?: number | null,
): string {
  // `Math.round`: 0,4 se escribiría «$us 0», que el sitio nunca dice.
  if (precioUsd == null || Math.round(precioUsd) <= 0) return 'Consultar precio'
  return formatearConTecho('$us', precioUsd, precioHastaUsd)
}

export function formatearPrecioBob(
  precioBob: number | null,
  precioBobHasta?: number | null,
): string | null {
  if (precioBob == null || Math.round(precioBob) <= 0) return null
  return formatearConTecho('Bs', precioBob, precioBobHasta)
}

const FORMATEADOR_MONTO = new Intl.NumberFormat('es-BO')

// Un monto único, no un rango: para datos de la subasta (`valorMercadoUsaUsd`)
// que se muestran etiquetados como lo que son, nunca como si fueran el precio
// del lote (`.claude/rules/precios.md`).
export function formatearMontoUsd(valor: number): string {
  return `$us ${FORMATEADOR_MONTO.format(Math.round(valor))}`
}
