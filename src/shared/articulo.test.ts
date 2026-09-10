import { describe, expect, it } from 'vitest'
import { construirArticleJsonLd } from './articulo'

describe('construirArticleJsonLd', () => {
  it('arma el objeto completo', () => {
    const articulo = construirArticleJsonLd({
      titulo: 'Política de cookies',
      url: 'https://elimportador.example/legales/cookies',
      fechaActualizacion: '2026-09-10',
      idOrganizacion: 'https://elimportador.example#organizacion',
    })

    expect(articulo).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Política de cookies',
      url: 'https://elimportador.example/legales/cookies',
      dateModified: '2026-09-10',
      inLanguage: 'es',
      publisher: { '@id': 'https://elimportador.example#organizacion' },
    })
  })
})
