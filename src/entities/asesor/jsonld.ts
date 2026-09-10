import type { Asesor } from './tipos'

export type PersonJsonLd = {
  '@context': 'https://schema.org'
  '@type': 'Person'
  name: string
  url: string
  jobTitle?: string
  description?: string
  image?: string
  worksFor: { '@id': string }
}

type ContextoOrganizacion = {
  urlSitio: string
  urlOrganizacion: string
}

/**
 * No incluye `sameAs`: `asesor.facebook`/`asesor.tiktok` no tienen un formato
 * de URL confirmado (la única otra superficie que los toca,
 * `secciones/perfil-asesor/contacto-asesor.tsx`, los usa como etiqueta de
 * texto, nunca como `href`). Ver docs/DECISIONES.md.
 *
 * Nunca imprime `asesor.whatsapp`: no es un dato público de `Person`, aunque
 * esté disponible en la entidad.
 */
export function construirPersonJsonLd(
  asesor: Asesor,
  contexto: ContextoOrganizacion,
): PersonJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: asesor.nombre,
    url: `${contexto.urlSitio}/a/${asesor.handle}`,
    ...(asesor.cargo != null ? { jobTitle: asesor.cargo } : {}),
    ...(asesor.bio != null ? { description: asesor.bio } : {}),
    ...(asesor.avatar != null ? { image: asesor.avatar } : {}),
    worksFor: { '@id': contexto.urlOrganizacion },
  }
}
