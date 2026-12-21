import { expect, type Page, test } from '@playwright/test'

// El asesor viaja del perfil a la ficha (`?asesor=<handle>`): quien abre un
// vehículo desde `/a/<handle>` le escribe a esa persona; quien lo abre desde
// cualquier otro lado sigue en la cola. Los asesores y los lotes son los de
// supabase/seed.sql (`pnpm db:reset` en el carril).

const ASESOR = { handle: 'tomas-guzman', nombre: 'Tomás Guzmán', telefono: '59170000112' }
const BOTON_COLA = 'Contactar asesor disponible'
const BOTON_DIRECTO = `Contactar a ${ASESOR.nombre}`
const URL_FICHA_CON_ASESOR = new RegExp(
  `/vehiculos/(usa|china|oficina)/[^/?]+\\?asesor=${ASESOR.handle}$`,
  'u',
)

async function abrirPrimeraFichaDelPerfil(page: Page, vista = ''): Promise<string> {
  await page.goto(`/a/${ASESOR.handle}${vista}`)
  const enlace = page.locator('main a[href^="/vehiculos/"]').first()
  await expect(enlace).toBeVisible()
  await enlace.click()
  await expect(page).toHaveURL(URL_FICHA_CON_ASESOR)
  return new URL(page.url()).pathname
}

async function contactar(page: Page, etiqueta: string) {
  await page.getByRole('button', { name: etiqueta }).click()
  const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
  await expect(confirmacion).toBeVisible()
  return confirmacion
}

async function esperarFichaDeCola(page: Page) {
  await expect(page.getByRole('button', { name: BOTON_COLA })).toBeVisible()
  await expect(page.getByText('Te atiende')).toHaveCount(0)
  await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toHaveCount(0)
}

test('desde el perfil, la ficha contacta directo a ese asesor', async ({ page }) => {
  const rutaLimpia = await abrirPrimeraFichaDelPerfil(page)

  const titulo = (await page.getByRole('heading', { level: 1 }).textContent())!
  const panel = page.locator('aside').filter({ hasText: 'Puesto en Bolivia' })
  await expect(panel.getByText(`Te atiende ${ASESOR.nombre}`)).toBeVisible()
  await expect(panel.getByRole('link', { name: ASESOR.nombre })).toHaveAttribute(
    'href',
    `/a/${ASESOR.handle}`,
  )
  await expect(page.getByRole('button', { name: BOTON_COLA })).toHaveCount(0)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new RegExp(`${rutaLimpia}$`, 'u'),
  )

  const confirmacion = await contactar(page, BOTON_DIRECTO)
  await expect(confirmacion.getByText(ASESOR.nombre)).toBeVisible()
  await expect(confirmacion.getByText(/Turno reservado hasta las/u)).toHaveCount(0)
  const enlace = confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })
  await expect(enlace).toHaveAttribute(
    'href',
    new RegExp(`^https://wa\\.me/${ASESOR.telefono}\\?`, 'u'),
  )
  // El mensaje nombra el vehículo: el RPC recibió la ficha además del asesor.
  const mensaje = new URL((await enlace.getAttribute('href'))!).searchParams.get('text')
  expect(mensaje).toContain(`vi el ${titulo}`)
})

for (const vista of ['lista', 'tabla']) {
  test(`la vista ${vista} del perfil también lleva al asesor`, async ({ page }) => {
    await abrirPrimeraFichaDelPerfil(page, `?vista=${vista}`)
    await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toBeVisible()
  })
}

test('el asesor se mantiene en un lote parecido y al usar el comparador', async ({ page }) => {
  // Un lote con parecidos de su misma marca no está garantizado en el primero
  // del inventario: se recorre hasta uno que los tenga.
  await page.goto(`/a/${ASESOR.handle}`)
  const enlaces = page.locator('main a[href^="/vehiculos/"]')
  await expect(enlaces.first()).toBeVisible()
  const hrefs = await enlaces.evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute('href')))
  const parecidos = page.locator('section').filter({ hasText: 'Lotes parecidos' })
  for (const href of hrefs) {
    await page.goto(href!)
    await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toBeVisible()
    if ((await parecidos.count()) > 0) break
  }
  const fichaPartida = new URL(page.url()).pathname

  await parecidos.locator('a[href^="/vehiculos/"]').first().click()
  await expect(page).toHaveURL(URL_FICHA_CON_ASESOR)
  await expect(page).not.toHaveURL(new RegExp(`${fichaPartida}\\?`, 'u'))
  await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toBeVisible()

  await page.getByRole('link', { name: 'Agregar al comparador' }).click()
  await expect(page).toHaveURL(new RegExp(`asesor=${ASESOR.handle}.*comparar=`, 'u'))
  await expect(page.getByRole('link', { name: 'Quitar del comparador' })).toBeVisible()
  await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toBeVisible()
})

test('el mismo vehículo abierto desde /vehiculos va a la cola', async ({ page }) => {
  const rutaLimpia = await abrirPrimeraFichaDelPerfil(page)

  await page.goto('/vehiculos')
  await page.locator(`main a[href="${rutaLimpia}"]`).first().click()
  await expect(page).toHaveURL(new RegExp(`${rutaLimpia}$`, 'u'))
  await esperarFichaDeCola(page)

  const confirmacion = await contactar(page, BOTON_COLA)
  await expect(confirmacion.getByText(/Turno reservado hasta las/u)).toBeVisible()
})

test('un ?asesor= que no se publica va a la cola, sin aviso', async ({ page }) => {
  const rutaLimpia = await abrirPrimeraFichaDelPerfil(page)

  // Inexistente, despublicado, sin WhatsApp, vacío y demasiado largo (seed).
  for (const handle of [
    'este-handle-no-existe',
    'jorge-rivero',
    'ines-calderon',
    '',
    'a'.repeat(41),
  ]) {
    await page.goto(`${rutaLimpia}?asesor=${handle}`)
    await esperarFichaDeCola(page)
  }
  await expect(page.getByRole('link', { name: 'Agregar al comparador' })).toHaveAttribute(
    'href',
    /^[^?]+\?comparar=/u,
  )
})

test('el enlace compartido conserva al asesor, también en mayúsculas', async ({ page }) => {
  const rutaLimpia = await abrirPrimeraFichaDelPerfil(page)

  await page.context().clearCookies()
  await page.goto(`${rutaLimpia}?asesor=${ASESOR.handle.toUpperCase()}`)
  await expect(page.getByRole('button', { name: BOTON_DIRECTO })).toBeVisible()
  await expect(page.getByRole('link', { name: ASESOR.nombre })).toHaveAttribute(
    'href',
    `/a/${ASESOR.handle}`,
  )
})
