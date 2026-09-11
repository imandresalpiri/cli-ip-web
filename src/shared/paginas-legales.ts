export type PaginaLegal = {
  slug: string
  titulo: string
}

/**
 * Solo las páginas legales que existen de verdad como ruta. Cuando se
 * construya una nueva, entra acá en el mismo commit — nunca antes: un enlace
 * a una página que no existe es peor que no tener el enlace. La lee tanto
 * `secciones/legales/enlaces-legales.tsx` como `secciones/global/pie.tsx`,
 * para que las dos listas nunca se desincronicen.
 */
export const PAGINAS_LEGALES: PaginaLegal[] = [
  { slug: 'cookies', titulo: 'Política de cookies' },
  { slug: 'privacidad', titulo: 'Política de privacidad' },
  { slug: 'accesibilidad', titulo: 'Accesibilidad' },
]
