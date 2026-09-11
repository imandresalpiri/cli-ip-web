import { expect, test } from '@playwright/test'

// `generateStaticParams` de `/guias/[slug]` devuelve el slug falso
// `sin-guias-publicadas` cuando `web.guias` está vacía, para no romper el
// build con `cacheComponents: true` (ver el comentario en esa ruta). Ese
// slug es un truco interno de build, nunca contenido real: este spec fija
// que nunca aparece en el sitemap ni en ningún enlace de /guias, y que
// visitarlo a mano da exactamente el mismo 404 que cualquier slug inventado.

const SLUG_FALSO = 'sin-guias-publicadas'
const COPY_NO_DISPONIBLE = 'Esta guía no está disponible'

test('el slug falso de build no aparece en el sitemap', async ({ page }) => {
  const respuesta = await page.request.get('/sitemap.xml')
  const cuerpo = await respuesta.text()
  expect(cuerpo).not.toContain(SLUG_FALSO)
})

test('el slug falso de build no aparece como enlace en /guias', async ({ page }) => {
  await page.goto('/guias')
  const enlaces = await page
    .locator(`a[href*="/guias/"]`)
    .evaluateAll((elementos) => elementos.map((elemento) => elemento.getAttribute('href')))
  expect(enlaces.some((href) => href?.includes(SLUG_FALSO))).toBe(false)
})

test('visitar el slug falso de build da el mismo 404 que un slug inventado', async ({ page }) => {
  await page.goto(`/guias/${SLUG_FALSO}`)
  await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()

  await page.goto('/guias/este-slug-no-existe-en-ningun-seed')
  await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()
})
