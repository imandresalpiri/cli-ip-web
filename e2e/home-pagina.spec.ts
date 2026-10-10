import { type Page, expect, test } from '@playwright/test'
import { ANCHOS } from './ayudas-lotes'

// La home entera en «Hoja de remate»: que la franja del reloj entre en la
// primera pantalla y que nada desborde a lo ancho de arriba abajo
// (`design/direccion-de-arte.md`, «Home»). La hoja de condición y el inventario
// sin remate tienen sus specs: `home-hoja.spec.ts` y `home-inventario.spec.ts`.

const FRANJA = '[data-franja]'

/** Los tamaños del objetivo: en un portátil la franja entra entera; en el
 * teléfono puede pasar hasta un cuarto de ventana, pero el reloj se ve entero
 * en todos (`docs/DECISIONES.md`, 2026-10-10). */
const PRIMERA_PANTALLA = [
  { ancho: 360, alto: 740, tope: 1.25 },
  { ancho: 412, alto: 915, tope: 1.25 },
  { ancho: 768, alto: 1024, tope: 1 },
  { ancho: 1280, alto: 720, tope: 1 },
  { ancho: 1280, alto: 800, tope: 1 },
  { ancho: 1366, alto: 768, tope: 1 },
  { ancho: 1440, alto: 900, tope: 1 },
  { ancho: 1920, alto: 1080, tope: 1 },
  { ancho: 375, alto: 812, tope: 1.25 },
  { ancho: 390, alto: 844, tope: 1.25 },
] as const

/** Baja hasta el pie de a tramos: dibuja lo que `content-visibility` aplaza y
 * dispara las fotos `lazy`, para medir la página como la ve quien la recorre. */
async function recorrer(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((listo) => setTimeout(listo, 60))
    }
  })
}

test.describe('home: la franja del reloj en la primera pantalla', () => {
  for (const { ancho, alto, tope } of PRIMERA_PANTALLA) {
    test(`a ${ancho.toString()} × ${alto.toString()} la franja termina dentro de ${tope.toString()} ventana(s)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: ancho, height: alto })
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready)
      const franja = page.locator(FRANJA)
      await expect(franja).toBeVisible()

      const fin = await franja.evaluate((el) => el.getBoundingClientRect().bottom)
      expect(fin).toBeLessThanOrEqual(alto * tope + 1)

      // Con subastas abiertas, el reloj se ve entero sin desplazar: en todos
      // los tamaños, no solo en los de escritorio.
      const reloj = franja.getByRole('timer')
      if ((await reloj.count()) > 0) {
        const caja = await reloj.boundingBox()
        expect(caja!.y + caja!.height).toBeLessThanOrEqual(alto)
        expect(caja!.x).toBeGreaterThanOrEqual(0)
        expect(caja!.x + caja!.width).toBeLessThanOrEqual(ancho)
      }
    })
  }
})

test.describe('home: toda la página', () => {
  for (const ancho of ANCHOS) {
    test(`a ${ancho.toString()} px nada desborda a lo ancho, recorrida hasta el pie`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/')
      await recorrer(page)
      const medidas = await page.evaluate(() => {
        const limite = document.documentElement.clientWidth
        // Lo oculto para la vista pero no para el lector de pantalla (`sr-only`,
        // el `thead` del tablero) vive recortado en 1 px: no es un desborde.
        const recortado = (el: Element): boolean => {
          for (let nodo: Element | null = el; nodo; nodo = nodo.parentElement) {
            const estilo = getComputedStyle(nodo)
            if (estilo.clipPath !== 'none' || estilo.clip !== 'auto') return true
          }
          return false
        }
        return {
          scrollWidth: document.documentElement.scrollWidth,
          limite,
          fuera: [...document.querySelectorAll('main *')]
            .filter((el) => {
              const caja = el.getBoundingClientRect()
              return caja.width > 0 && caja.right > limite + 0.5 && !recortado(el)
            })
            .map((el) => `${el.tagName.toLowerCase()}: ${el.textContent.slice(0, 40)}`),
        }
      })
      expect(medidas.scrollWidth).toBeLessThanOrEqual(medidas.limite)
      // Ningún elemento visible pasa del borde derecho de la ventana, tampoco
      // dentro de la sección que `content-visibility` dibuja al acercarse.
      expect(medidas.fuera).toEqual([])
    })
  }
})
