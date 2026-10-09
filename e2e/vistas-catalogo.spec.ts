import { expect, type Page, test } from '@playwright/test'
import { ANCHOS, loteDeCadaOrigen, lotesPublicados } from './ayudas-lotes'

// Las tres vistas de `/vehiculos` y el comparador de `/comparar` a cuatro
// anchos (`design/arquitectura-informacion-catalogo.md`, G). Convierte en
// pruebas de la suite las mediciones que antes se hicieron con scripts
// sueltos: desborde, tabla contra contenedor, fotos cargadas, 44 px de
// toque, precio sin desplazar, `thead` pegado, enlaces anidados, canónica y
// vista por defecto.
//
// Los casos que necesitan un lote que la base no tenga (una subasta abierta,
// un lote sin foto, una subasta sin fecha) se saltan con su motivo, nunca se
// borran: con la base demo de `../ip` (`pnpm db:reset:demo`) corren los que
// pueden.

const VISTAS = ['rejilla', 'lista', 'tabla'] as const
type Vista = (typeof VISTAS)[number]

const UA_ESCRITORIO =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
const UA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'

function rutaVista(vista: Vista): string {
  // Rejilla es el default: su URL no lleva `vista=`.
  return vista === 'rejilla' ? '/vehiculos' : `/vehiculos?vista=${vista}`
}

async function sinDesborde(page: Page): Promise<{ scroll: number; cliente: number }> {
  return page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }))
}

// Cuenta anidamientos de `<a>` en el HTML crudo del servidor. Un navegador
// «repara» `<a><a>` al parsear, así que mirar el DOM no ve el defecto: hay
// que mirar la respuesta.
function maximaProfundidadDeEnlaces(html: string): number {
  let profundidad = 0
  let maxima = 0
  for (const etiqueta of html.matchAll(/<\/?a(?=[\s>])[^>]*>/giu)) {
    if (etiqueta[0].startsWith('</')) profundidad = Math.max(0, profundidad - 1)
    else profundidad += 1
    maxima = Math.max(maxima, profundidad)
  }
  return maxima
}

for (const [nombre, userAgent] of [
  ['escritorio', UA_ESCRITORIO],
  ['iPhone', UA_IPHONE],
] as const) {
  test.describe(`vista por defecto con user-agent de ${nombre}`, () => {
    test.use({ userAgent })

    test('/vehiculos sin ?vista= es Rejilla: ni tabla ni filas de lista', async ({ page }) => {
      await page.goto('/vehiculos')
      const selector = page.getByRole('navigation', { name: 'Vista del catálogo' })
      await expect(selector.getByRole('link', { name: 'Rejilla' })).toHaveAttribute(
        'aria-current',
        'true',
      )
      await expect(page.getByRole('table')).toHaveCount(0)
      await expect(page.locator('.lote-lista')).toHaveCount(0)
      // Una tarjeta de lote: un `<li>` con el enlace a una ficha.
      const tarjeta = page
        .locator('main li')
        .filter({
          has: page.locator('a[href^="/vehiculos/"][href*="/"]:not([href$="/vehiculos"])'),
        })
        .first()
      await expect(tarjeta).toBeVisible()
    })
  })
}

test.describe('/vehiculos: selector de vista', () => {
  test('tres enlaces en orden Rejilla · Lista · Tabla, de 44 px de alto como mínimo', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    const enlaces = page.getByRole('navigation', { name: 'Vista del catálogo' }).getByRole('link')
    await expect(enlaces).toHaveText(['Rejilla', 'Lista', 'Tabla'])
    for (const enlace of await enlaces.all()) {
      const caja = await enlace.boundingBox()
      expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  })
})

test.describe('/vehiculos: canónica', () => {
  test('sin «?» aunque la URL llegue con vista, página y filtro', async ({ page }) => {
    await page.goto('/vehiculos?vista=lista&pagina=2&origen=usa&orden=precio_asc')
    const canonica = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonica).not.toBeNull()
    expect(canonica).not.toContain('?')
    expect(canonica).toMatch(/\/vehiculos$/u)
  })
})

test.describe('/vehiculos: sin desborde ni enlaces anidados, en cuatro anchos', () => {
  for (const vista of VISTAS) {
    test(`ningún <a> anidado en la vista ${vista}`, async ({ page }) => {
      const respuesta = await page.request.get(rutaVista(vista))
      expect(respuesta.ok()).toBe(true)
      expect(maximaProfundidadDeEnlaces(await respuesta.text())).toBeLessThanOrEqual(1)
    })

    for (const ancho of ANCHOS) {
      test(`${vista} a ${ancho.toString()} px no desborda la página`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: 900 })
        await page.goto(rutaVista(vista))
        await expect(page.locator('main a[href^="/vehiculos/"]').first()).toBeVisible()
        const { scroll, cliente } = await sinDesborde(page)
        expect(scroll).toBeLessThanOrEqual(cliente)
      })
    }
  }
})

test.describe('/vehiculos: Tabla', () => {
  for (const ancho of [375, 768] as const) {
    test(`el precio del primer lote se ve sin desplazar la tabla a ${ancho.toString()} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto('/vehiculos?vista=tabla')
      const fila = page
        .getByRole('table')
        .locator('tbody tr')
        .filter({ has: page.locator('td') })
        .first()
      const precio = fila.locator('td').first()
      await expect(precio).toBeVisible()

      const region = page.getByRole('region').filter({ has: page.getByRole('table') })
      expect(await region.evaluate((el) => el.scrollLeft)).toBe(0)

      const caja = await precio.boundingBox()
      expect(caja).not.toBeNull()
      expect(caja!.x).toBeGreaterThanOrEqual(0)
      expect(caja!.x + caja!.width).toBeLessThanOrEqual(ancho)
    })
  }

  test('a 1280 px el thead sigue pegado arriba tras bajar 600 px, y la tabla no desplaza', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/vehiculos?vista=tabla')
    const tabla = page.getByRole('table')
    await expect(tabla).toBeVisible()

    const region = page.getByRole('region').filter({ has: tabla })
    const medidas = await region.evaluate((el) => ({
      scroll: el.scrollWidth,
      cliente: el.clientWidth,
    }))
    expect(medidas.scroll).toBeLessThanOrEqual(medidas.cliente)

    const alto = await page.evaluate(() => document.documentElement.scrollHeight)
    test.skip(
      alto < 1400,
      'la página es demasiado corta para bajar 600 px: faltan lotes en la base.',
    )
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)

    const cabecera = tabla.locator('thead th').first()
    const caja = await cabecera.boundingBox()
    expect(caja).not.toBeNull()
    expect(caja!.y).toBeGreaterThanOrEqual(-1)
    expect(caja!.y).toBeLessThan(5)
  })

  test('la casilla de comparar mide 44×44 de toque', async ({ page }) => {
    await page.goto('/vehiculos?vista=tabla')
    const caja = await page
      .getByRole('checkbox', { name: /^Comparar /u })
      .first()
      .boundingBox()
    expect(caja?.width ?? 0).toBeGreaterThanOrEqual(44)
    expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44)
  })
})

test.describe('/vehiculos: Lista', () => {
  test('a 375 px el título usa el ancho de la fila y el precio no se le superpone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    await page.goto('/vehiculos?vista=lista')
    const fila = page.locator('.lote-lista').first()
    await expect(fila).toBeVisible()

    const titulo = await fila.locator('.lote-titulo').boundingBox()
    const precio = await fila.locator('.lote-precio').boundingBox()
    const contenedor = await fila.boundingBox()
    expect(titulo).not.toBeNull()
    expect(precio).not.toBeNull()
    expect(contenedor).not.toBeNull()

    // Casi todo el ancho que deja la foto (96 px) a la izquierda.
    expect(titulo!.width).toBeGreaterThan((contenedor!.width - 96) * 0.7)
    const seSuperponen =
      titulo!.x < precio!.x + precio!.width &&
      precio!.x < titulo!.x + titulo!.width &&
      titulo!.y < precio!.y + precio!.height &&
      precio!.y < titulo!.y + titulo!.height
    expect(seSuperponen).toBe(false)
  })

  test('la casilla de comparar mide 44×44 de toque', async ({ page }) => {
    await page.goto('/vehiculos?vista=lista')
    const caja = await page
      .getByRole('checkbox', { name: /^Comparar /u })
      .first()
      .boundingBox()
    expect(caja?.width ?? 0).toBeGreaterThanOrEqual(44)
    expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44)
  })
})

test.describe('/vehiculos: grupos por remate', () => {
  test('con orden por cierre y subastas abiertas hay un encabezado «Subastas abiertas»', async ({
    page,
  }) => {
    const { usaAbierta, oficina } = await loteDeCadaOrigen()
    test.skip(
      usaAbierta == null || oficina == null,
      'Hace falta una subasta abierta y un lote de stock para que la página tenga más de un grupo: ' +
        'cargar la base demo (`pnpm db:reset:demo` en ../ip).',
    )
    await page.goto('/vehiculos')
    await expect(page.getByRole('heading', { level: 2, name: /Subastas abiertas/u })).toBeVisible()
  })

  test('con otro orden no se agrupa', async ({ page }) => {
    await page.goto('/vehiculos?orden=precio_asc')
    await expect(page.getByRole('heading', { level: 2, name: /Subastas abiertas/u })).toHaveCount(0)
  })

  test('el estado «Sin fecha» de una subasta sin cierre se ve en el lote', async ({ page }) => {
    const lotes = await lotesPublicados()
    const sinFecha = lotes.find((lote) => lote.origen === 'usa' && lote.fin_subasta_utc == null)
    test.skip(
      sinFecha == null,
      'Ninguna subasta publicada tiene fin_subasta_utc nulo: la base demo no trae el estado ' +
        '`sin-fecha`. Se fuerza por SQL en la base local (UPDATE en public.vehicles) para verlo.',
    )
    await page.goto('/vehiculos?vista=lista&orden=cierre')
    await expect(page.getByText('Sin fecha').first()).toBeVisible()
  })
})
