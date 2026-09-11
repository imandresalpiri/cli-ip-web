import { describe, expect, it } from 'vitest'
import { resolverUrlSitio } from './config'

describe('resolverUrlSitio', () => {
  it('usa la variable de entorno cuando está definida', () => {
    expect(resolverUrlSitio({ NEXT_PUBLIC_SITE_URL: 'https://elimportadordevehiculos.com' })).toBe(
      'https://elimportadordevehiculos.com',
    )
  })

  it('cae a localhost fuera de un build de producción', () => {
    expect(resolverUrlSitio({ NODE_ENV: 'development' })).toBe('http://localhost:3000')
    expect(resolverUrlSitio({ NODE_ENV: 'test' })).toBe('http://localhost:3000')
    expect(resolverUrlSitio({})).toBe('http://localhost:3000')
  })

  it('lanza en un build de producción sin la variable, en vez de degradar en silencio', () => {
    expect(() => resolverUrlSitio({ NODE_ENV: 'production' })).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })

  it('en producción, la variable definida gana y no lanza', () => {
    expect(
      resolverUrlSitio({ NEXT_PUBLIC_SITE_URL: 'https://x.com', NODE_ENV: 'production' }),
    ).toBe('https://x.com')
  })
})
