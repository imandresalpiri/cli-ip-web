import { expect, test } from '@playwright/test'
import { stockPublicado, subastasAbiertas } from './ayudas-lotes'

// «Inventario de hoy · sin remate» de la home (`secciones/home/
// inventario-sin-remate.tsx`; `design/direccion-de-arte.md`, «Home», 6): solo
// oficina y catálogo China, en tarjetas compactas, después de la hoja. Lo que
// la base no trae se salta con su motivo.

const HOJA = 'section[aria-labelledby="hoja-titulo"]'
const INVENTARIO = 'section[aria-labelledby="inventario-titulo"]'

test.describe('home: inventario sin remate', () => {
  test('aparece después de la hoja, con hasta seis tarjetas y ninguna subasta', async ({
    page,
  }) => {
    const stock = await stockPublicado()
    test.skip(
      stock.length === 0,
      'La base no tiene unidades en oficina ni de catálogo China: la sección no se renderiza.',
    )

    await page.goto('/')
    const seccion = page.locator(INVENTARIO)
    await seccion.scrollIntoViewIfNeeded()
    await expect(seccion.getByText('Inventario de hoy · sin remate')).toBeVisible()
    await expect(seccion.getByRole('heading', { level: 2 })).toHaveText(
      /^(Listos en oficina y a pedido de China|Listos en oficina|A pedido de China)$/u,
    )
    await expect(
      seccion.getByText(new RegExp(`^${stock.length.toString()} lotes?( · |$)`, 'u')),
    ).toBeVisible()

    const destinos = await seccion
      .locator('li a')
      .evaluateAll((enlaces) => enlaces.map((enlace) => enlace.getAttribute('href') ?? ''))
    expect(destinos.length).toBeGreaterThan(0)
    expect(destinos.length).toBeLessThanOrEqual(6)
    for (const destino of destinos) expect(destino).toMatch(/^\/vehiculos\/(oficina|china)\//u)
    expect(destinos.filter((destino) => destino.startsWith('/vehiculos/usa/'))).toEqual([])

    await expect(seccion.getByRole('checkbox')).toHaveCount(0)
    await expect(seccion.getByRole('link', { name: 'Ver todo el inventario' })).toHaveAttribute(
      'href',
      '/vehiculos',
    )

    // La hoja va antes; «Lotes destacados» ya no existe.
    const orden = await page.evaluate(
      ([hoja, inventario]) =>
        document.querySelector(hoja)!.compareDocumentPosition(document.querySelector(inventario)!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      [HOJA, INVENTARIO] as const,
    )
    expect(orden).toBeTruthy()
    await expect(page.getByText('Lotes destacados')).toHaveCount(0)
  })

  test('las fotos son lazy, con medidas, y no se piden mientras la sección está lejos', async ({
    page,
  }) => {
    const stock = await stockPublicado()
    test.skip(
      !stock.some((lote) => lote.imagen != null),
      'La base no tiene stock con foto: no hay imagen que medir.',
    )

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await page.waitForLoadState('load')
    const fotos = page.locator(`${INVENTARIO} img`)
    for (const foto of await fotos.all()) {
      await expect(foto).toHaveAttribute('loading', 'lazy')
      await expect(foto).toHaveAttribute('decoding', 'async')
      await expect(foto).toHaveAttribute('width', /^\d+$/u)
      await expect(foto).toHaveAttribute('height', /^\d+$/u)
    }
    // Sin desplazar, ninguna llegó: no compiten con la foto del hero.
    const cargadasArriba = await fotos.evaluateAll(
      (imagenes) =>
        imagenes.filter(
          (img) =>
            (img as HTMLImageElement).currentSrc !== '' &&
            (img as HTMLImageElement).complete &&
            (img as HTMLImageElement).naturalWidth > 0,
        ).length,
    )
    expect(cargadasArriba).toBe(0)

    await page.locator(INVENTARIO).scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        fotos.first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true)
  })
})

test.describe('home: inventario sin remate según lo que haya publicado', () => {
  test('sin subastas abiertas queda justo después de la hoja del lote en stock', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length > 0,
      'La base demo trae subastas abiertas; la home sin subastas se vio forzándola por SQL en la base local (hoja con sello verde y el inventario debajo) y la cubren los tests de componente.',
    )
    await page.goto('/')
    await expect(page.locator('section[aria-labelledby="tablero-titulo"]')).toHaveCount(0)
    await expect(page.locator(`${HOJA} [data-sello]`)).toHaveAttribute('data-sello', 'verde')
    const siguiente = await page
      .locator(HOJA)
      .evaluate((hoja) => hoja.nextElementSibling?.getAttribute('aria-labelledby'))
    expect(siguiente).toBe('inventario-titulo')
  })

  test('con subastas y sin stock la sección no se renderiza', async ({ page }) => {
    const stock = await stockPublicado()
    test.skip(
      stock.length > 0,
      'La base demo trae stock; la home sin stock se vio forzándola por SQL en la base local y la cubre inventario-sin-remate.test.tsx.',
    )
    await page.goto('/')
    await expect(page.locator(INVENTARIO)).toHaveCount(0)
  })
})
