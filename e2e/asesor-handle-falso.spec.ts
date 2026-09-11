import { expect, test } from '@playwright/test'

// `generateStaticParams` de `/a/[handle]` devuelve el handle falso
// `sin-asesores-publicados` cuando `web.asesores` (ya filtrada por
// `whatsapp`) está vacía, para no romper el build con `cacheComponents: true`
// (ver `src/shared/params-estaticos.ts`). Ese handle es un truco interno de
// build, nunca un asesor real: este spec fija que nunca aparece en el
// sitemap ni en ningún enlace de /asesores, y que visitarlo a mano da
// exactamente el mismo 404 que cualquier handle inventado — la base local
// tiene asesores publicados, así que el 404 se ejercita igual sin depender
// de que la lista esté vacía de verdad.

const HANDLE_FALSO = 'sin-asesores-publicados'
const COPY_NO_DISPONIBLE = 'Este perfil no está disponible'

test('el handle falso de build no aparece en el sitemap', async ({ page }) => {
  const respuesta = await page.request.get('/sitemap.xml')
  const cuerpo = await respuesta.text()
  expect(cuerpo).not.toContain(HANDLE_FALSO)
})

test('el handle falso de build no aparece como enlace en /asesores', async ({ page }) => {
  await page.goto('/asesores')
  const enlaces = await page
    .locator('a[href^="/a/"]')
    .evaluateAll((elementos) => elementos.map((elemento) => elemento.getAttribute('href')))
  expect(enlaces.some((href) => href?.includes(HANDLE_FALSO))).toBe(false)
})

test('visitar el handle falso de build da el mismo 404 que un handle inventado', async ({
  page,
}) => {
  await page.goto(`/a/${HANDLE_FALSO}`)
  await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()

  await page.goto('/a/este-handle-no-existe-en-ningun-seed')
  await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()
})
