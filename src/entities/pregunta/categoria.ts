const ETIQUETAS: Record<string, string> = {
  general: 'General',
  usa: 'EE. UU.',
  china: 'China',
  oficina: 'Oficina',
  pagos: 'Pagos',
  legal: 'Legal',
}

/**
 * Los seis valores de `categoria` que fija el CHECK de `web_faqs` en
 * `.proyecto/contratos/web-base.sql` (`web.faqs`). Un valor fuera de esa lista no debería llegar nunca, pero se
 * muestra capitalizado en vez de romper la página.
 */
export function etiquetaCategoriaPregunta(categoria: string): string {
  const conocida = ETIQUETAS[categoria]
  if (conocida) return conocida
  return categoria.charAt(0).toUpperCase() + categoria.slice(1)
}
