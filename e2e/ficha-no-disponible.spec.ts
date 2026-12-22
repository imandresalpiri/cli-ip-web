import { expect, type Page, test } from '@playwright/test'
import { idComparacion, loteDeCadaOrigen, lotesCerrados, type LotePublicado } from './ayudas-lotes'

// Una subasta que ya cerró no se muestra en ningún lado, y quien llega por un
// enlace viejo encuentra vehículos disponibles y a un asesor
// (`docs/DECISIONES.md`, 2026-12-22). El lote cerrado es el Subaru Outback de
// supabase/seed.sql: la vista todavía lo publica, y el sitio no.

const ASESOR = { handle: 'tomas-guzman', nombre: 'Tomás Guzmán', telefono: '59170000112' }
const BOTON_COLA = 'Contactar asesor disponible'

let cerrado: LotePublicado

test.beforeAll(async () => {
  const cerrados = await lotesCerrados()
  test.skip(cerrados.length === 0, 'la base no publica ninguna subasta cerrada')
  cerrado = cerrados[0]!
})

function enlacesDeFicha(page: Page) {
  return page.locator('main a[href^="/vehiculos/"]')
}

async function sinElCerrado(page: Page) {
  await expect(page.locator(`a[href^="/vehiculos/usa/${cerrado.slug}"]`)).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText(cerrado.titulo)
}

test.describe('el lote cerrado no sale en ningún lado', () => {
  for (const ruta of ['/', '/vehiculos', '/vehiculos?vista=lista', '/vehiculos?vista=tabla']) {
    test(`${ruta}`, async ({ page }) => {
      await page.goto(ruta)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await sinElCerrado(page)
      await expect(page.getByText('Subastas cerradas')).toHaveCount(0)
    })
  }

  test('el catálogo no ofrece su marca como faceta ni cuenta su lote', async ({ page }) => {
    await page.goto('/vehiculos')
    await expect(enlacesDeFicha(page).first()).toBeVisible()
    // «Subaru» sólo existe en el lote cerrado: ni opción de marca ni conteo.
    await expect(page.getByText('Subaru')).toHaveCount(0)
    const respuesta = await page.request.get('/vehiculos?marca=Subaru')
    expect(respuesta.ok()).toBe(true)
    await page.goto('/vehiculos?marca=Subaru')
    await expect(page.getByText('Sin resultados')).toBeVisible()
  })

  test('el perfil de un asesor', async ({ page }) => {
    await page.goto(`/a/${ASESOR.handle}`)
    await expect(enlacesDeFicha(page).first()).toBeVisible()
    await sinElCerrado(page)
  })

  test('«Lotes parecidos» de otra subasta de EE. UU.', async ({ page }) => {
    const { usaAbierta } = await loteDeCadaOrigen()
    test.skip(!usaAbierta, 'la base no tiene una subasta abierta')
    await page.goto(`/vehiculos/usa/${usaAbierta!.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await sinElCerrado(page)
  })

  test('el comparador lo trata como un lote que no existe', async ({ page }) => {
    const { oficina, usaAbierta } = await loteDeCadaOrigen()
    test.skip(!oficina || !usaAbierta, 'la base no tiene con qué comparar')
    const ids = [idComparacion(cerrado), idComparacion(oficina!), idComparacion(usaAbierta!)]
    await page.goto(`/comparar?comparar=${ids.join(',')}`)
    await expect(page.getByRole('heading', { name: 'Comparar vehículos' })).toBeVisible()
    await expect(page.locator('main')).not.toContainText(cerrado.titulo)

    // Con uno solo que exista no hay nada que comparar: al catálogo, con ese
    // lote todavía marcado.
    await page.goto(`/comparar?comparar=${idComparacion(cerrado)},${idComparacion(oficina!)}`)
    await expect(page).toHaveURL(/\/vehiculos\?/u)
    expect(decodeURIComponent(page.url())).toContain(idComparacion(oficina!))
    expect(decodeURIComponent(page.url())).not.toContain(idComparacion(cerrado))
  })

  test('el sitemap', async ({ request }) => {
    const respuesta = await request.get('/sitemap.xml')
    expect(respuesta.ok()).toBe(true)
    const xml = await respuesta.text()
    expect(xml).toContain('/vehiculos')
    expect(xml).not.toContain(cerrado.slug)
  })
})

test.describe('el enlace viejo', () => {
  test('dice que ya no está, ofrece hasta seis vehículos disponibles y contacta', async ({
    page,
  }) => {
    await page.goto(`/vehiculos/usa/${cerrado.slug}`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Este vehículo ya no está disponible' }),
    ).toBeVisible()
    await expect(page.getByText(/se haya vendido o que la subasta haya cerrado/u)).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/u)

    const tarjetas = enlacesDeFicha(page)
    const total = await tarjetas.count()
    expect(total).toBeGreaterThan(0)
    expect(total).toBeLessThanOrEqual(12) // cada tarjeta puede traer más de un enlace
    await sinElCerrado(page)
    await expect(page.locator('main ul > li')).not.toHaveCount(0)
    expect(await page.locator('main ul > li').count()).toBeLessThanOrEqual(6)
    // Sin parámetro, las tarjetas van a la ficha limpia.
    for (const href of await tarjetas.evaluateAll((nodos) =>
      nodos.map((nodo) => nodo.getAttribute('href')),
    )) {
      expect(href).not.toContain('asesor=')
    }

    await expect(page.getByRole('link', { name: 'Ver el catálogo' })).toHaveAttribute(
      'href',
      '/vehiculos',
    )
    await expect(page.getByText(/Te atiende/u)).toHaveCount(0)

    await page.getByRole('button', { name: BOTON_COLA }).click()
    await expect(page.getByRole('dialog', { name: 'Contacto confirmado' })).toBeVisible()
  })

  test('una subasta abierta va primero entre los vehículos ofrecidos', async ({ page }) => {
    const { usaAbierta } = await loteDeCadaOrigen()
    test.skip(!usaAbierta, 'la base no tiene una subasta abierta')
    await page.goto(`/vehiculos/usa/${cerrado.slug}`)
    await expect(enlacesDeFicha(page).first()).toBeVisible()
    const primero = await enlacesDeFicha(page).first().getAttribute('href')
    expect(primero).toMatch(/^\/vehiculos\/usa\//u)
  })

  test('con ?asesor= el botón es directo a esa persona y las tarjetas conservan el parámetro', async ({
    page,
  }) => {
    await page.goto(`/vehiculos/usa/${cerrado.slug}?asesor=${ASESOR.handle}`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Este vehículo ya no está disponible' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: BOTON_COLA })).toHaveCount(0)

    const hrefs = await enlacesDeFicha(page).evaluateAll((nodos) =>
      nodos.map((nodo) => nodo.getAttribute('href')),
    )
    expect(hrefs.length).toBeGreaterThan(0)
    for (const href of hrefs) expect(href).toContain(`?asesor=${ASESOR.handle}`)

    await page.getByRole('button', { name: `Contactar a ${ASESOR.nombre}` }).click()
    const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
    await expect(confirmacion).toBeVisible()
    await expect(confirmacion.getByText(ASESOR.nombre)).toBeVisible()
    await expect(confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })).toHaveAttribute(
      'href',
      new RegExp(`^https://wa\\.me/${ASESOR.telefono}\\?`, 'u'),
    )
  })

  test('un handle que no se publica va a la cola', async ({ page }) => {
    await page.goto(`/vehiculos/usa/${cerrado.slug}?asesor=nadie-por-aqui`)
    await expect(page.getByRole('button', { name: BOTON_COLA })).toBeVisible()
    for (const href of await enlacesDeFicha(page).evaluateAll((nodos) =>
      nodos.map((nodo) => nodo.getAttribute('href')),
    )) {
      expect(href).not.toContain('asesor=')
    }
  })

  for (const ruta of ['/vehiculos/usa/este-lote-nunca-existio', '/vehiculos/otro/loquesea']) {
    test(`${ruta} muestra la misma página`, async ({ page }) => {
      await page.goto(ruta)
      await expect(
        page.getByRole('heading', { level: 1, name: 'Este vehículo ya no está disponible' }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: BOTON_COLA })).toBeVisible()
    })
  }
})
