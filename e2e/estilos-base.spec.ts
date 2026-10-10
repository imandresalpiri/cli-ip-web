import { expect, test } from '@playwright/test'

// `design/tokens.css` pone `text-wrap: pretty` en los `<p>` dentro de
// `@layer base`. Sin capa le ganaba a cualquier utilidad de Tailwind y un
// `<p class="whitespace-nowrap">` se partía igual (docs/DECISIONES.md,
// 2026-10-09). Es un defecto de cascada y de medida: jsdom no resuelve capas
// ni mide texto, así que se prueba en el navegador, sobre la hoja real del
// sitio. `whitespace-nowrap` existe en la hoja porque otros componentes lo usan.

const TEXTO_LARGO =
  'Un párrafo bastante más largo de lo que cabe en doscientos píxeles de ancho, ' +
  'para que el navegador tenga que partirlo en varios renglones si le dejan.'

test('un <p> con whitespace-nowrap no se parte; uno sin utilidades sigue en pretty', async ({
  page,
}) => {
  await page.goto('/como-funciona')

  const medidas = await page.evaluate((texto) => {
    const caja = document.createElement('div')
    caja.style.cssText = 'position:absolute;top:0;left:0;width:200px'
    caja.innerHTML =
      `<p id="medida-nowrap" class="whitespace-nowrap">${texto}</p>` +
      `<p id="medida-normal">${texto}</p>`
    document.body.append(caja)

    const leer = (id: string) => {
      const p = document.getElementById(id)!
      const estilo = getComputedStyle(p)
      return {
        textWrapMode: estilo.textWrapMode,
        textWrapStyle: estilo.textWrapStyle,
        whiteSpace: estilo.whiteSpace,
        renglones: Math.round(p.getBoundingClientRect().height / parseFloat(estilo.lineHeight)),
      }
    }
    const resultado = { nowrap: leer('medida-nowrap'), normal: leer('medida-normal') }
    caja.remove()
    return resultado
  }, TEXTO_LARGO)

  expect(medidas.nowrap.whiteSpace).toBe('nowrap')
  expect(medidas.nowrap.textWrapMode).toBe('nowrap')
  expect(medidas.nowrap.renglones).toBe(1)

  expect(medidas.normal.textWrapStyle).toBe('pretty')
  expect(medidas.normal.textWrapMode).toBe('wrap')
  expect(medidas.normal.renglones).toBeGreaterThan(1)
})
