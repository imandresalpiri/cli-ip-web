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

// Archivo se carga con el eje `wdth` (62..125). Si el archivo servido no lo
// trae, `font-stretch` se ignora en silencio y los titulares condensados de
// «Hoja de remate» salen de ancho normal.
test('Archivo usa su eje de ancho: font-stretch 62% es más angosto que 100%', async ({ page }) => {
  await page.goto('/como-funciona')

  const anchos = await page.evaluate(async () => {
    await document.fonts.load('800 32px archivo')
    const medir = (stretch: number) => {
      const span = document.createElement('span')
      span.style.cssText =
        'position:absolute;white-space:nowrap;font-size:32px;font-weight:800;' +
        `font-family:var(--fuente-display);font-stretch:${stretch.toString()}%`
      span.textContent = 'Subastas abiertas · Chevrolet Silverado 2019 · cierra hoy'
      document.body.append(span)
      const ancho = span.getBoundingClientRect().width
      span.remove()
      return ancho
    }
    return { condensado: medir(62), normal: medir(100), ancho: medir(125) }
  })

  expect(anchos.condensado).toBeLessThan(anchos.normal * 0.75)
  expect(anchos.ancho).toBeGreaterThan(anchos.normal * 1.15)
})

// Tope de `design/ficha-hoja-de-remate.md` («Presupuesto»): las fuentes de una
// ruta típica, transferidas, no pasan de 110 KB. `pnpm presupuesto` no las
// mide (CLAUDE.md, tabla de presupuesto).
test('las fuentes que baja la home pesan 110 KB o menos', async ({ page }) => {
  const fuentes: { url: string; bytes: number }[] = []
  page.on('response', (respuesta) => {
    if (respuesta.request().resourceType() !== 'font') return
    void respuesta
      .request()
      .sizes()
      .then((tamanos) => fuentes.push({ url: respuesta.url(), bytes: tamanos.responseBodySize }))
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)

  const total = fuentes.reduce((suma, fuente) => suma + fuente.bytes, 0)
  expect(fuentes.length, 'al menos Archivo y JetBrains Mono').toBeGreaterThanOrEqual(2)
  expect(total, JSON.stringify(fuentes)).toBeLessThanOrEqual(110 * 1024)
})
