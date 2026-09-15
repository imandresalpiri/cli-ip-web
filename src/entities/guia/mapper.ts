import type { Guia } from './tipos'

/**
 * Forma de una fila de `web.guias`. Coincide con
 * `Database['web']['Views']['guias']['Row']` (`src/shared/tipos/web.ts`,
 * generado): Postgres no propaga el `NOT NULL` de `web_articles` a través de
 * la vista, así que hasta `slug`, `titulo`, `cuerpo_html`, `categoria_etiqueta`
 * y `publicado_en` llegan tipadas como nullable aunque la tabla base y sus
 * check constraints (`web_articles_publicado_chk`, la FK `NOT NULL` a
 * `web_article_categories`) garanticen que una fila publicada siempre las
 * trae — se validan con `campoRequerido()`, igual que
 * `entities/asesor/mapper.ts`. `orden` y `categoria` (el slug del catálogo)
 * no se mapean al dominio: `orden` solo ordena la consulta del repositorio,
 * y `categoria` viaja en la vista para cuando la biblioteca filtre por
 * categoría, pero hoy el sitio solo muestra `categoria_etiqueta` — ver
 * `docs/DECISIONES.md` (2026-09-15).
 */
export type FilaGuia = {
  slug: string | null
  titulo: string | null
  resumen: string | null
  cuerpo_html: string | null
  portada: string | null
  categoria: string | null
  categoria_etiqueta: string | null
  minutos: number | null
  seo_title: string | null
  seo_description: string | null
  publicado_en: string | null
  orden: number | null
  autor: string | null
  autor_avatar: string | null
  autor_handle: string | null
}

function campoRequerido<T>(valor: T | null, campo: string): T {
  if (valor == null) throw new Error(`fila de guía sin ${campo}`)
  return valor
}

export function mapearFilaGuia(fila: FilaGuia): Guia {
  return {
    slug: campoRequerido(fila.slug, 'slug'),
    titulo: campoRequerido(fila.titulo, 'titulo'),
    resumen: fila.resumen,
    cuerpo: campoRequerido(fila.cuerpo_html, 'cuerpo_html'),
    portada: fila.portada,
    categoria: campoRequerido(fila.categoria_etiqueta, 'categoria_etiqueta'),
    minutos: fila.minutos,
    seoTitulo: fila.seo_title,
    seoDescripcion: fila.seo_description,
    publicadoEn: campoRequerido(fila.publicado_en, 'publicado_en'),
    autor: fila.autor,
    autorAvatar: fila.autor_avatar,
    autorHandle: fila.autor_handle,
  }
}
