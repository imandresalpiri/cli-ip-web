import { type Page, expect, test } from '@playwright/test'
import { ANCHOS, subastasAbiertas } from './ayudas-lotes'

// La franja del reloj de la home (`secciones/home/franja-reloj.tsx` y
// `reloj-franja.tsx`): que el reloj exista y ande, que no gire con
// `prefers-reduced-motion`, y qué pasa cuando el cierre vence. Con la base sin
// subastas abiertas no hay reloj, y esos casos se saltan con su motivo.

const FRANJA = '[data-franja]'
const TABLERO = 'section[aria-labelledby="tablero-titulo"]'

function leerReloj(page: Page): Promise<string> {
  return page
    .locator('[role="timer"] [data-digito]')
    .evaluateAll((celdas) => celdas.map((celda) => celda.textContent).join(''))
}

test.describe('home: franja del reloj', () => {
  test('el reloj existe, presenta el lote que cierra primero y cambia de valor', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: la franja no lleva reloj.',
    )

    await page.goto('/')
    const franja = page.locator(FRANJA)
    await expect(franja.getByRole('timer')).toBeVisible()
    await expect(franja.getByRole('heading', { level: 2 })).toHaveText(abiertas[0]!.titulo)
    await expect(franja.getByRole('link', { name: 'Ver la ficha del lote' })).toHaveAttribute(
      'href',
      `/vehiculos/usa/${abiertas[0]!.slug}`,
    )

    const antes = await leerReloj(page)
    expect(antes).toMatch(/^\d{6,}$/u)
    expect(antes).not.toMatch(/^0+$/u)
    await expect.poll(() => leerReloj(page), { timeout: 5000 }).not.toBe(antes)
  })

  test('el reloj no se sale de la franja', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: la franja no lleva reloj.',
    )

    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/')
      const reloj = await page.locator('[role="timer"]').boundingBox()
      expect(reloj!.x).toBeGreaterThanOrEqual(0)
      expect(reloj!.x + reloj!.width).toBeLessThanOrEqual(ancho)
    }
  })
})

test.describe('home: movimiento del reloj', () => {
  test('con prefers-reduced-motion el reloj sigue andando y nada se anima', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: la franja no lleva reloj.',
    )

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const antes = await leerReloj(page)
    await expect.poll(() => leerReloj(page), { timeout: 5000 }).not.toBe(antes)

    const movimiento = await page.evaluate(() => ({
      celdasQueGiran: document.querySelectorAll('.remate-reloj-gira').length,
      animacionesDeCelda: [...document.querySelectorAll('[data-digito]')].filter(
        (celda) => getComputedStyle(celda).animationName !== 'none',
      ).length,
      guiasAnimadas: [...document.querySelectorAll('.remate-guia')].filter(
        (guia) => getComputedStyle(guia).animationName !== 'none',
      ).length,
      // El punto que late usa `motion-safe:`: con movimiento reducido no hay bucles.
      enCurso: document.getAnimations().filter((animacion) => animacion.playState === 'running')
        .length,
    }))
    expect(movimiento).toEqual({
      celdasQueGiran: 0,
      animacionesDeCelda: 0,
      guiasAnimadas: 0,
      enCurso: 0,
    })
  })

  test('sin preferencia de movimiento, el dígito que cambia gira', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: la franja no lleva reloj.',
    )

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await expect(page.locator('[data-digito].remate-reloj-gira').first()).toBeAttached({
      timeout: 5000,
    })
    await expect(page.locator('[data-digito].remate-reloj-gira').first()).toHaveCSS(
      'animation-name',
      'giro-digito',
    )
  })
})

test.describe('home: cuando no queda cierre', () => {
  test('al vencer el cierre pasa al siguiente lote, y nunca muestra un reloj en cero', async ({
    page,
  }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length === 0,
      'La base no tiene subastas abiertas: la franja no lleva reloj.',
    )

    // El reloj del visitante, tres segundos antes del primer cierre.
    const primerCierre = new Date(abiertas[0]!.fin_subasta_utc!).getTime()
    await page.clock.install({ time: primerCierre - 3000 })
    await page.goto('/')
    const franja = page.locator(FRANJA)
    await expect(franja.getByRole('heading', { level: 2 })).toHaveText(abiertas[0]!.titulo)

    const vistos: string[] = []
    for (let paso = 0; paso < 5; paso++) {
      await page.clock.runFor(1000)
      vistos.push(await leerReloj(page))
    }
    expect(vistos).not.toContain('000000')

    if (abiertas.length > 1) {
      await expect(franja.getByRole('heading', { level: 2 })).toHaveText(abiertas[1]!.titulo)
      await expect(franja.getByRole('timer')).toBeVisible()
    } else {
      await expect(franja.getByRole('timer')).toHaveCount(0)
    }
  })

  test('sin subastas abiertas la franja presenta un lote en stock, sin reloj', async ({ page }) => {
    const abiertas = await subastasAbiertas()
    test.skip(
      abiertas.length > 0,
      'La base demo trae subastas abiertas; el estado sin subastas se verificó forzándolo por SQL en la base local y lo cubren franja-reloj.test.tsx y hero.test.tsx.',
    )
    await page.goto('/')
    const franja = page.locator(FRANJA)
    await expect(franja.getByRole('timer')).toHaveCount(0)
    await expect(franja.getByText('Puesto en Bolivia')).toBeVisible()
    await expect(page.locator(TABLERO)).toHaveCount(0)
  })
})
