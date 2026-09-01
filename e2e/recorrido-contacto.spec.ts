import { expect, test } from '@playwright/test'

// El recorrido que no se negocia (docs/PLAN.md, fase 1): home → filtrar el
// catálogo → abrir una ficha → contactar → terminar con un enlace a WhatsApp.
//
// Necesita el esquema `web` expuesto en PostgREST y al menos un vehículo
// público con un asesor con `public_whatsapp` (docs/PENDIENTES-CRM.md, paso 0).
// Mientras el backend no esté conectado con datos reales, este spec falla en
// el paso de abrir una ficha porque el catálogo está vacío — es el estado
// esperado, no un bug de la web. Ver docs/ESTADO.md.
test('un visitante filtra el catálogo, abre una ficha y contacta a un asesor', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  // { exact: true }: sin esto, "Vehículos" matchea por substring y también
  // encuentra el link del logo ("El Importador de vehículos — inicio"). Con
  // exact, matchea el de la nav principal Y el del pie de página — .first()
  // toma el de la nav, que es el que está visible sin hacer scroll.
  await page.getByRole('link', { name: 'Vehículos', exact: true }).first().click()
  await expect(page).toHaveURL(/\/vehiculos$/)

  const primeraFicha = page.locator('a[href^="/vehiculos/"]').first()
  await expect(primeraFicha).toBeVisible()
  await primeraFicha.click()
  await expect(page).toHaveURL(/\/vehiculos\/(usa|china|oficina)\/[^/]+$/)

  await page.getByRole('button', { name: 'Contactar asesor disponible' }).click()

  const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
  await expect(confirmacion).toBeVisible()
  await expect(confirmacion.getByText(/#WEB-/)).toBeVisible()

  const enlaceWhatsApp = confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })
  await expect(enlaceWhatsApp).toHaveAttribute('href', /^https:\/\/wa\.me\//)
})

test('dos visitantes distintos reciben asesores distintos', async ({ browser }) => {
  const contextoUno = await browser.newContext()
  const contextoDos = await browser.newContext()
  const paginaUno = await contextoUno.newPage()
  const paginaDos = await contextoDos.newPage()

  await paginaUno.goto('/')
  await paginaDos.goto('/')
  await paginaUno.getByRole('button', { name: 'Contactar asesor disponible' }).click()
  await paginaDos.getByRole('button', { name: 'Contactar asesor disponible' }).click()

  const referenciaUno = await paginaUno
    .getByRole('dialog', { name: 'Contacto confirmado' })
    .getByText(/#WEB-/)
    .textContent()
  const referenciaDos = await paginaDos
    .getByRole('dialog', { name: 'Contacto confirmado' })
    .getByText(/#WEB-/)
    .textContent()

  expect(referenciaUno).not.toBe(referenciaDos)

  await contextoUno.close()
  await contextoDos.close()
})
