const ETIQUETAS: Record<string, string> = {
  guia: 'Guía',
  proceso: 'Proceso',
  costos: 'Costos',
  legal: 'Legal',
  noticia: 'Noticia',
}

/**
 * `web_articles_category_chk` fija los cinco valores de `categoria`
 * (`docs/SUPERFICIE-PUBLICA.md`). Un valor fuera de esa lista no debería
 * llegar nunca, pero se muestra capitalizado en vez de romper la página.
 */
export function etiquetaCategoria(categoria: string): string {
  const conocida = ETIQUETAS[categoria]
  if (conocida) return conocida
  return categoria.charAt(0).toUpperCase() + categoria.slice(1)
}
