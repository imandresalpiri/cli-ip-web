export type ArticleJsonLd = {
  '@context': 'https://schema.org'
  '@type': 'Article'
  headline: string
  url: string
  dateModified: string
  inLanguage: 'es'
  publisher: { '@id': string }
}

/**
 * Genérico, no es una entidad de dominio — igual que `shared/breadcrumb.ts`.
 * Las cinco páginas legales lo usan; ninguna es un `Vehiculo` ni un `Asesor`.
 */
export function construirArticleJsonLd(datos: {
  titulo: string
  url: string
  fechaActualizacion: string
  idOrganizacion: string
}): ArticleJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: datos.titulo,
    url: datos.url,
    dateModified: datos.fechaActualizacion,
    inLanguage: 'es',
    publisher: { '@id': datos.idOrganizacion },
  }
}
