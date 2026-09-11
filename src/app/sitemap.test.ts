import { describe, expect, it, vi } from 'vitest'

// `web.guias` arranca vacía, y `generateStaticParams` de `/guias/[slug]`
// devuelve un slug falso (`sin-guias-publicadas`) para no romper el build con
// `cacheComponents: true` (ver el comentario en esa ruta). Ese slug es un
// truco interno de build, no una guía real: si se colara acá, Google lo
// indexaría y cualquier visitante que lo pisara vería el 404 de una guía que
// nunca existió, sin ninguna pista de qué pasó. `sitemap.ts` arma `deGuias`
// mapeando `guiaRepositorio.listar()` directamente, nunca
// `generateStaticParams` — este test fija que esa separación se mantenga.
vi.mock('@/infra/repositorios/vehiculos', () => ({
  vehiculoRepositorio: { listar: vi.fn(() => []) },
}))
vi.mock('@/infra/repositorios/asesores', () => ({ asesorRepositorio: { listar: vi.fn(() => []) } }))
vi.mock('@/infra/repositorios/guias', () => ({
  guiaRepositorio: { listar: vi.fn(() => []) },
}))

const { default: sitemap } = await import('./sitemap')

describe('sitemap', () => {
  it('con web.guias vacía, no incluye el slug falso de generateStaticParams', async () => {
    const rutas = await sitemap()
    const urlsDeGuias = rutas.filter((ruta) => ruta.url.includes('/guias/'))
    expect(urlsDeGuias).toHaveLength(0)
    expect(rutas.some((ruta) => ruta.url.includes('sin-guias-publicadas'))).toBe(false)
  })
})
