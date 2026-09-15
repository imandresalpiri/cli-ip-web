export type Guia = {
  slug: string
  titulo: string
  resumen: string | null
  /**
   * HTML ya sanitizado por el CRM al guardar. El sitio no lo renderiza, lo
   * imprime — pero antes vuelve a pasar por `shared/html-guia.ts`
   * (`sanitizarCuerpoGuia`), la allowlist de seguridad del sitio. Nunca a
   * `dangerouslySetInnerHTML` sin pasar por ahí.
   */
  cuerpo: string
  portada: string | null
  categoria: string
  minutos: number | null
  seoTitulo: string | null
  seoDescripcion: string | null
  publicadoEn: string
  autor: string | null
  autorAvatar: string | null
  autorHandle: string | null
}
