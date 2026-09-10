import { idOrganizacion } from '@/shared/config'
import type { Ajustes } from './tipos'

export type OrganizationJsonLd = {
  '@context': 'https://schema.org'
  '@type': 'Organization'
  '@id': string
  name: string
  url: string
  legalName?: string
  taxID?: string
  sameAs?: string[]
  address?: {
    '@type': 'PostalAddress'
    streetAddress?: string
    addressLocality?: string
  }
}

export function construirOrganizationJsonLd(
  ajustes: Ajustes,
  urlSitio: string,
): OrganizationJsonLd {
  const sameAs = [ajustes.facebook, ajustes.tiktok].filter((url): url is string => url != null)

  const address =
    ajustes.direccion != null || ajustes.ciudad != null
      ? {
          '@type': 'PostalAddress' as const,
          ...(ajustes.direccion != null ? { streetAddress: ajustes.direccion } : {}),
          ...(ajustes.ciudad != null ? { addressLocality: ajustes.ciudad } : {}),
        }
      : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': idOrganizacion(urlSitio),
    name: ajustes.nombre,
    url: urlSitio,
    ...(ajustes.razonSocial != null ? { legalName: ajustes.razonSocial } : {}),
    ...(ajustes.nit != null ? { taxID: ajustes.nit } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(address ? { address } : {}),
  }
}
