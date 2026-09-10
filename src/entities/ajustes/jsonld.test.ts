import { describe, expect, it } from 'vitest'
import type { Ajustes } from './tipos'
import { construirOrganizationJsonLd } from './jsonld'

function ajustesBase(): Ajustes {
  return {
    nombre: 'El Importador de vehículos',
    lema: null,
    whatsapp: null,
    direccion: null,
    ciudad: null,
    horario: null,
    facebook: null,
    tiktok: null,
    mostrarBob: false,
    razonSocial: null,
    nit: null,
  }
}

const urlSitio = 'https://elimportador.example'

describe('construirOrganizationJsonLd', () => {
  it('arma el objeto completo con razón social, NIT, redes y dirección', () => {
    const org = construirOrganizationJsonLd(
      {
        ...ajustesBase(),
        direccion: 'Av. Siempre Viva 123',
        ciudad: 'Santa Cruz de la Sierra',
        facebook: 'https://facebook.com/elimportador',
        tiktok: 'https://tiktok.com/@elimportador',
        razonSocial: 'El Importador de Vehículos S.R.L.',
        nit: '1234567890',
      },
      urlSitio,
    )

    expect(org).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${urlSitio}#organizacion`,
      name: 'El Importador de vehículos',
      url: urlSitio,
      legalName: 'El Importador de Vehículos S.R.L.',
      taxID: '1234567890',
      sameAs: ['https://facebook.com/elimportador', 'https://tiktok.com/@elimportador'],
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Av. Siempre Viva 123',
        addressLocality: 'Santa Cruz de la Sierra',
      },
    })
  })

  it('sin razón social ni NIT, no imprime esas claves', () => {
    const org = construirOrganizationJsonLd(ajustesBase(), urlSitio)
    expect(org).not.toHaveProperty('legalName')
    expect(org).not.toHaveProperty('taxID')
  })

  it('sin redes, no imprime sameAs', () => {
    const org = construirOrganizationJsonLd(ajustesBase(), urlSitio)
    expect(org).not.toHaveProperty('sameAs')
  })

  it('sin dirección ni ciudad, no imprime address', () => {
    const org = construirOrganizationJsonLd(ajustesBase(), urlSitio)
    expect(org).not.toHaveProperty('address')
  })

  it('con una sola red, sameAs trae solo esa', () => {
    const org = construirOrganizationJsonLd(
      { ...ajustesBase(), facebook: 'https://facebook.com/elimportador' },
      urlSitio,
    )
    expect(org.sameAs).toEqual(['https://facebook.com/elimportador'])
  })

  it('el @id siempre incluye el sufijo #organizacion', () => {
    const org = construirOrganizationJsonLd(ajustesBase(), urlSitio)
    expect(org['@id']).toBe(`${urlSitio}#organizacion`)
  })
})
