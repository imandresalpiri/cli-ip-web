/**
 * Convierte un texto (título de sección, categoría) en un id seguro para
 * `href="#id"`/`<section id>`. Hace falta porque algunos textos que se
 * convierten en id cruzan un límite de datos (`web.faqs.categoria`): nunca se
 * interpola un string ajeno directo en un selector CSS o un atributo `id`.
 */
export function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
