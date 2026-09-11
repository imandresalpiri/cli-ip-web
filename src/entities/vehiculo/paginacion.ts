export const TAMANO_PAGINA_CATALOGO = 12

/** Cae a la página 1 en vez de a una rejilla vacía: sin filas, o pedida una
 * página que quedó fuera de rango (por ejemplo, tras cambiar los filtros). */
export function paginaValida(
  paginaSolicitada: number,
  total: number,
  porPagina: number = TAMANO_PAGINA_CATALOGO,
): number {
  if (total === 0) return 1
  const totalPaginas = Math.ceil(total / porPagina)
  if (paginaSolicitada < 1 || paginaSolicitada > totalPaginas) return 1
  return paginaSolicitada
}
