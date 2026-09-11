import { describe, expect, it, vi } from 'vitest'

// `web.guias` arranca vacía, y lo mismo le puede pasar a `web.asesores` (un
// equipo recién publicado, o sin que a nadie se le cargó todavía el
// WhatsApp público). `generateStaticParams` de `/guias/[slug]` y de
// `/a/[handle]` devuelve un valor falso (`sin-guias-publicadas`,
// `sin-asesores-publicados`) para no romper el build con
// `cacheComponents: true` (ver `src/shared/params-estaticos.ts`). Esos
// valores son un truco interno de build, no contenido real: si se colaran
// acá, Google los indexaría y cualquier visitante que los pisara vería el
// 404 de algo que nunca existió, sin ninguna pista de qué pasó. `sitemap.ts`
// arma `deGuias` y `deAsesores` mapeando los repositorios directamente,
// nunca `generateStaticParams` — estos tests fijan que esa separación se
// mantenga.
vi.mock('@/infra/repositorios/vehiculos', () => ({
  vehiculoRepositorio: { listar: vi.fn(() => ({ datos: [], total: 0 })) },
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

  it('con web.asesores vacía, no incluye el handle falso de generateStaticParams', async () => {
    const rutas = await sitemap()
    const urlsDeAsesores = rutas.filter((ruta) => ruta.url.includes('/a/'))
    expect(urlsDeAsesores).toHaveLength(0)
    expect(rutas.some((ruta) => ruta.url.includes('sin-asesores-publicados'))).toBe(false)
  })
})
