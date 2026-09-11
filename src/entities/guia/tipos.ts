export type Guia = {
  slug: string
  titulo: string
  resumen: string | null
  /** Markdown crudo — se renderiza con `shared/markdown.ts`, nunca con `dangerouslySetInnerHTML` directo. */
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
