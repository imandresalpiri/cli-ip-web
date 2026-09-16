// El valor de búsqueda entra crudo en la sintaxis `or=(columna.operador.valor,...)` de PostgREST:
// una coma abre una condición nueva, un punto se confunde con el separador `columna.operador.valor`
// y un paréntesis abre o cierra un grupo que el visitante nunca pidió. La gramática de PostgREST
// resuelve esto envolviendo el valor en comillas dobles y escapando `\` y `"` adentro — se aplica
// siempre, no solo cuando aparece un caracter especial, así que no hay que decidir caso por caso qué
// es peligroso (`docs/DECISIONES.md`, 2026-09-16).
function escaparValorPostgrest(valor: string): string {
  return `"${valor.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

/** `null` para "sin búsqueda": recorta espacios y trata una cadena vacía o de
 * solo espacios como si `q` no hubiera llegado — nunca un filtro que no
 * filtra nada. */
export function normalizarBusqueda(q: string | null | undefined): string | null {
  const limpio = q?.trim() ?? ''
  return limpio.length > 0 ? limpio : null
}

/** El cuerpo del `.or()` que filtra `web.vehiculos` por título, marca o
 * modelo. Recibe un término ya normalizado (nunca vacío) — llamar con la
 * salida de `normalizarBusqueda()`. `ilike` no ignora acentos: limitación
 * conocida y aceptada, no un bug (`docs/DECISIONES.md`, 2026-09-16). */
export function filtroBusquedaVehiculo(terminoNormalizado: string): string {
  const patron = escaparValorPostgrest(`%${terminoNormalizado}%`)
  return (['titulo', 'marca', 'modelo'] as const)
    .map((columna) => `${columna}.ilike.${patron}`)
    .join(',')
}

/** Mismo criterio que `filtroBusquedaVehiculo`, evaluado en memoria: lo usa
 * `calcularContadoresFaceta()` para que el panel de facetas nunca prometa un
 * lote que la búsqueda ya descartó. Substring, sin distinguir mayúsculas,
 * sin ignorar acentos — a propósito el mismo comportamiento que `ilike`, no
 * uno "mejor", para que las dos superficies coincidan siempre. */
export function coincideBusqueda(
  q: string | null | undefined,
  campos: { titulo: string | null; marca: string | null; modelo: string | null },
): boolean {
  const termino = normalizarBusqueda(q)
  if (!termino) return true
  const buscado = termino.toLowerCase()
  return [campos.titulo, campos.marca, campos.modelo].some((valor) =>
    valor?.toLowerCase().includes(buscado),
  )
}
