import { expect, test } from '@playwright/test'
import { ANCHOS, lotesPublicados, subastasAbiertas } from './ayudas-lotes'

// La primera mitad de la home en «Hoja de remate»: maquetación, hero con plano
// y tablero «Subastas abiertas» (`design/direccion-de-arte.md`, «Home»). La
// franja del reloj tiene su spec, `home-reloj.spec.ts`. No asume qué hay en la
// base: lee los lotes publicados y se salta, con su motivo, lo que no trae.

const HERO = 'section[aria-labelledby="hero-titulo"]'
const FRANJA = '[data-franja]'
const TABLERO = 'section[aria-labelledby="tablero-titulo"]'

test.describe('home: maquetación', () => {
  for (const ancho of ANCHOS) {
    test(`a ${ancho.toString()} px no hay desborde horizontal`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/')
      await expect(page.locator(HERO)).toBeVisible()
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
    })

    test(`a ${ancho.toString()} px la primera pantalla tiene hero y franja, y llena la ventana`, async ({
      page,
    }) => {
      const alto = 900
      await page.setViewportSize({ width: ancho, height: alto })
      await page.goto('/')

      await expect(page.locator(`${HERO} h1`)).toBeVisible()
      await expect(page.locator(FRANJA)).toBeVisible()

      const medidas = await page.evaluate(
        ([hero, franja]) => {
          const caja = (selector: string) =>
            document.querySelector(selector)!.getBoundingClientRect()
          return {
            cabecera: caja('header').height,
            token: parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue('--alto-cabecera'),
            ),
            heroArriba: caja(hero).top,
            heroAbajo: caja(hero).bottom,
            franjaArriba: caja(franja).top,
            franjaAbajo: caja(franja).bottom,
          }
        },
        [HERO, FRANJA] as const,
      )
      // `--alto-cabecera` es un valor medido: si la cabecera cambia de alto, esto avisa.
      expect(Math.abs(medidas.cabecera - medidas.token)).toBeLessThanOrEqual(1)
      // Cabecera, hero y franja van pegados y, juntos, ocupan al menos la ventana.
      expect(Math.abs(medidas.heroArriba - medidas.cabecera)).toBeLessThanOrEqual(1)
      expect(Math.abs(medidas.franjaArriba - medidas.heroAbajo)).toBeLessThanOrEqual(1)
      expect(medidas.franjaAbajo).toBeGreaterThanOrEqual(alto - 1)
    })
  }
})

test.describe('home: hero', () => {
  test('la foto del plano es la del LCP: prioridad alta, nunca lazy, con medidas y visible', async ({
    page,
  }) => {
    const lotes = await lotesPublicados()
    test.skip(
      !lotes.some((lote) => lote.imagen != null),
      'La base no tiene ningún lote con foto: el plano no tiene qué mostrar.',
    )
    await page.goto('/')
    const foto = page.locator(`${HERO} figure img`)
    await expect(foto).toBeVisible()
    await expect(foto).toHaveAttribute('fetchpriority', 'high')
    await expect(foto).toHaveAttribute('loading', 'eager')
    await expect(foto).toHaveAttribute('width', /^\d+$/u)
    await expect(foto).toHaveAttribute('height', /^\d+$/u)
    await expect(foto).toHaveCSS('opacity', '1')
    await expect(foto).toHaveCSS('mix-blend-mode', 'screen')
    await expect
      .poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true)
  })

  test('el conteo vivo dice cuántas subastas hay abiertas, o no aparece si no hay ninguna', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    await page.goto('/')
    const conteo = page.locator(HERO).getByText(/subastas? abiertas?/u)
    if (abiertas.length === 0) {
      await expect(conteo).toHaveCount(0)
    } else {
      const sustantivo = abiertas.length === 1 ? 'subasta abierta' : 'subastas abiertas'
      await expect(conteo).toContainText(`${abiertas.length.toString()} ${sustantivo}`)
    }
    await expect(page.locator(`${HERO} h1`)).toHaveText(
      'El daño, el título y el precio, antes de que pujes.',
    )
  })
})

test.describe('home: tablero «Subastas abiertas»', () => {
  test('es una tabla con una fila por subasta, hasta ocho, y la primera destacada', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: el tablero no se renderiza.',
    )

    await page.goto('/')
    const tablero = page.locator(TABLERO)
    await expect(
      tablero.getByRole('heading', { level: 2, name: 'Subastas abiertas' }),
    ).toBeVisible()
    const tabla = tablero.getByRole('table')
    await expect(tabla).toHaveAccessibleName(/Subastas abiertas, ordenadas por hora de cierre/u)
    await expect(tabla.getByRole('columnheader')).toHaveCount(6)

    const filas = tablero.locator('tbody tr')
    await expect(filas).toHaveCount(Math.min(abiertas.length, 8))
    await expect(tablero.locator('tbody tr[data-primera]')).toHaveCount(1)
    await expect(filas.first()).toHaveAttribute('data-primera', '')
    await expect(filas.first().getByRole('rowheader')).toContainText(abiertas[0]!.titulo)
    // La misma subasta que lleva el reloj.
    await expect(page.locator(FRANJA).getByRole('heading', { level: 2 })).toHaveText(
      abiertas[0]!.titulo,
    )
    await expect(
      tablero.getByText(new RegExp(`^${abiertas.length.toString()} lotes? · `, 'u')),
    ).toBeVisible()
  })

  test('cada fila es un enlace de 44 px o más y ninguna desborda a 375 px', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: el tablero no se renderiza.',
    )

    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/')
      const filas = await page.locator(`${TABLERO} tbody tr`).evaluateAll((trs) =>
        trs.map((tr) => {
          tr.scrollIntoView({ block: 'center' })
          const caja = tr.getBoundingClientRect()
          const enlace = tr.querySelector('a')
          const esquinas: [number, number][] = [
            [caja.left + 4, caja.top + 4],
            [caja.right - 4, caja.bottom - 4],
            [caja.left + caja.width / 2, caja.top + caja.height / 2],
          ]
          return {
            alto: caja.height,
            todaLaFilaEsElEnlace: esquinas.every(
              ([x, y]) => document.elementFromPoint(x, y) === enlace,
            ),
            desborda: [...tr.querySelectorAll('*')].some(
              (hijo) =>
                hijo.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5,
            ),
          }
        }),
      )
      for (const fila of filas) {
        expect(fila.alto).toBeGreaterThanOrEqual(44)
        expect(fila.todaLaFilaEsElEnlace).toBe(true)
        expect(fila.desborda).toBe(false)
      }
    }
  })

  test('con más de ocho subastas enlaza al catálogo de subastas', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length <= 8,
      `La base tiene ${abiertas.length.toString()} subastas abiertas: el enlace «Ver todas las subastas» solo aparece con más de ocho (lo cubre tablero-subastas.test.tsx).`,
    )
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Ver todas las subastas' })).toHaveAttribute(
      'href',
      '/vehiculos?origen=usa',
    )
  })
})
