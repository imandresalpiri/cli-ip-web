import { expect, test } from '@playwright/test'
import { stockPublicado, subastasAbiertas } from './ayudas-lotes'

// La hoja de condición de la home (`secciones/home/hoja-condicion.tsx` y
// `sello-hoja.tsx`; `design/direccion-de-arte.md`, «Home», 5). No asume qué hay
// en la base: con subastas abiertas la hoja es la del lote del reloj; sin
// ellas, la de un lote en stock. Lo que la base no trae se salta con su motivo.

const HOJA = 'section[aria-labelledby="hoja-titulo"]'

test.describe('home: hoja de condición', () => {
  test('existe, presenta el lote del reloj o uno en stock, y lleva sus seis celdas', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    const stock = await stockPublicado()
    test.skip(
      abiertas.length === 0 && stock.length === 0,
      'La base no tiene subastas abiertas ni stock: la hoja no se renderiza.',
    )

    await page.goto('/')
    const seccion = page.locator(HOJA)
    await expect(
      seccion.getByRole('heading', { level: 2, name: 'Cada subasta, con su hoja' }),
    ).toBeVisible()
    await expect(
      seccion.getByText('Los mismos campos en todos los lotes, en el mismo lugar.'),
    ).toBeVisible()

    const hoja = seccion.getByRole('article')
    const titulo = (await hoja.getByRole('heading', { level: 3 }).textContent()) ?? ''
    if (abiertas.length > 0) {
      // La misma subasta que lleva el reloj.
      expect(titulo).toBe(abiertas[0]!.titulo)
    } else {
      expect(stock.map((lote) => lote.titulo)).toContain(titulo)
    }

    await expect(hoja.getByRole('term')).toHaveCount(6)
    await expect(hoja.getByRole('definition')).toHaveCount(6)
    await expect(hoja.getByText('Puesto en Bolivia')).toBeVisible()
    await expect(hoja.getByRole('link', { name: 'Ver la ficha completa' })).toHaveAttribute(
      'href',
      /^\/vehiculos\/(usa|china|oficina)\//u,
    )
    await expect(hoja.getByRole('button', { name: 'Contactar asesor disponible' })).toBeVisible()
    // Nunca un guion por dato ausente ni un signo de exclamación.
    expect(await hoja.locator('dd').allTextContents()).not.toContain('—')
    expect(await seccion.textContent()).not.toMatch(/[!¡]/u)
  })

  test('el sello es rojo con una subasta abierta y verde con un lote en stock', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    const stock = await stockPublicado()
    test.skip(
      abiertas.length === 0 && stock.length === 0,
      'La base no tiene subastas abiertas ni stock: la hoja no se renderiza.',
    )

    await page.goto('/')
    const sello = page.locator(`${HOJA} [data-sello]`)
    await expect(sello).toHaveCount(1)
    await expect(sello).toBeVisible()
    if (abiertas.length > 0) {
      await expect(sello).toHaveAttribute('data-sello', 'rojo')
      await expect(sello).toContainText(/^Cierra /u)
      await expect(sello.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/u)
      await expect(sello).not.toContainText(/\b0+h 0+m\b|00:00:00/u)
    } else {
      await expect(sello).toHaveAttribute('data-sello', 'verde')
      await expect(sello).toContainText(/^(En oficina|A pedido)/u)
    }
  })
})

test.describe('home: sello de la hoja', () => {
  for (const ancho of [375, 599, 600, 768, 1280, 1920]) {
    test(`a ${ancho.toString()} px el sello ${ancho < 600 ? 'es estático y sin giro' : 'va girado sobre el borde'}, y no tapa ningún dato`, async ({
      page,
    }) => {
      const abiertas = await subastasAbiertas()
      const stock = await stockPublicado()
      test.skip(
        abiertas.length === 0 && stock.length === 0,
        'La base no tiene subastas abiertas ni stock: la hoja no se renderiza.',
      )

      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/')
      const hoja = page.locator(`${HOJA} article`)
      await hoja.scrollIntoViewIfNeeded()
      const sello = hoja.locator('[data-sello]')
      await expect(sello).toBeVisible()

      if (ancho < 600) {
        await expect(sello).toHaveCSS('position', 'static')
        await expect(sello).toHaveCSS('rotate', 'none')
      } else {
        await expect(sello).toHaveCSS('position', 'absolute')
        await expect(sello).toHaveCSS('rotate', '-5deg')
      }

      // Tapado de verdad: se sondea cada dato en una rejilla de puntos y se
      // mira qué elemento queda arriba.
      const tapados = await hoja.evaluate((articulo) => {
        const elSello = articulo.querySelector('[data-sello]')!
        return [...articulo.querySelectorAll('h3, header p, dt, dd, a, button')]
          .filter((dato) => {
            const caja = dato.getBoundingClientRect()
            for (let i = 0; i <= 5; i++) {
              for (let j = 0; j <= 2; j++) {
                const x = caja.left + 1 + ((caja.width - 2) * i) / 5
                const y = caja.top + 1 + ((caja.height - 2) * j) / 2
                const arriba = document.elementFromPoint(x, y)
                if (arriba && elSello.contains(arriba)) return true
              }
            }
            return false
          })
          .map((dato) => dato.textContent.slice(0, 30))
      })
      expect(tapados).toEqual([])

      // Ninguna celda se sale de la hoja ni recorta su texto.
      const celdas = await hoja.evaluate((articulo) => {
        const borde = articulo.getBoundingClientRect().right
        return [...articulo.querySelectorAll('dl > div, dt, dd')].filter(
          (celda) =>
            celda.getBoundingClientRect().right > borde + 0.5 ||
            celda.scrollWidth > celda.clientWidth + 1,
        ).length
      })
      expect(celdas).toBe(0)
    })
  }

  test('con una subasta que cierra hoy el sello dice «Cierra hoy» y el tiempo que falta', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    const finDeHoyLaPaz = new Date(Date.now() - 4 * 3_600_000)
    finDeHoyLaPaz.setUTCHours(23, 59, 59, 999)
    const cierraHoy =
      abiertas.length > 0 &&
      new Date(abiertas[0]!.fin_subasta_utc!).getTime() <= finDeHoyLaPaz.getTime() + 4 * 3_600_000
    test.skip(
      !cierraHoy,
      'La primera subasta de la base no cierra hoy en La Paz (la demo las siembra a dos días o más); el sello «Cierra hoy» se vio forzándolo por SQL en la base local y lo cubren hoja-condicion.test.ts y hoja-condicion.test.tsx.',
    )
    await page.goto('/')
    await expect(page.locator(`${HOJA} [data-sello]`)).toContainText(/^Cierra hoy · \d+(h \d+)?m/u)
  })
})
