import { expect, type Page, test } from '@playwright/test'
import { idComparacion, loteDeCadaOrigen, lotesPublicados } from './ayudas-lotes'

// `/comparar` a 1280 y 1920 px, con lotes reales mezclando subasta y stock
// (`design/arquitectura-informacion-catalogo.md`, G). Los lotes salen de la
// base por PostgREST y el caso se salta con su motivo si la base no los
// tiene: con la base del carril (`pnpm db:reset`, supabase/seed.sql) corren todos.

async function irAComparar(page: Page, ids: string[]) {
  await page.goto(`/comparar?comparar=${ids.map((id) => encodeURIComponent(id)).join(',')}`)
  await expect(page.getByRole('table')).toBeVisible()
}

async function esperarFotos(page: Page, selector: string) {
  await expect
    .poll(
      () =>
        page.evaluate((sel) => {
          const fotos = [...document.querySelectorAll<HTMLImageElement>(sel)]
          return fotos.length > 0 && fotos.every((foto) => foto.complete && foto.naturalWidth > 0)
        }, selector),
      { message: `todas las fotos de «${selector}» cargan (naturalWidth > 0)` },
    )
    .toBe(true)
}

async function dosYTresLotes() {
  const { usaAbierta, oficina, china } = await loteDeCadaOrigen()
  test.skip(
    usaAbierta == null || oficina == null || china == null,
    'Hace falta una subasta abierta, un lote de oficina y uno de China para mezclar subasta ' +
      'y stock: resetear la base del carril (`pnpm db:reset`).',
  )
  return {
    dos: [usaAbierta!, oficina!],
    tres: [usaAbierta!, oficina!, china!],
  }
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
})

test.describe('/comparar: medidas y fotos', () => {
  for (const [cantidad, clave] of [
    [2, 'dos'],
    [3, 'tres'],
  ] as const) {
    for (const ancho of [1280, 1920] as const) {
      test(`con ${cantidad.toString()} lotes la tabla mide lo mismo que su contenedor a ${ancho.toString()} px`, async ({
        page,
      }) => {
        const lotes = (await dosYTresLotes())[clave]
        await page.setViewportSize({ width: ancho, height: 900 })
        await irAComparar(page, lotes.map(idComparacion))

        const tabla = page.getByRole('table')
        const region = page.getByRole('region').filter({ has: tabla })
        const anchoTabla = (await tabla.boundingBox())!.width
        const anchoRegion = await region.evaluate((el) => el.clientWidth)
        expect(Math.abs(anchoTabla - anchoRegion)).toBeLessThanOrEqual(1)
      })
    }

    test(`con ${cantidad.toString()} lotes cada foto de cabecera carga`, async ({ page }) => {
      const lotes = (await dosYTresLotes())[clave]
      await irAComparar(page, lotes.map(idComparacion))
      const cabecera = page.getByRole('table').locator('thead')
      await expect(cabecera.getByRole('img')).toHaveCount(lotes.filter((l) => l.imagen).length)
      await esperarFotos(page, 'table thead img')
    })
  }

  test('un lote sin foto dice «Sin foto» en vez de dejar una caja vacía', async ({ page }) => {
    const lotes = await lotesPublicados()
    const sinFoto = lotes.find((lote) => lote.imagen == null)
    const conFoto = lotes.find((lote) => lote.imagen != null && lote !== sinFoto)
    test.skip(
      sinFoto == null || conFoto == null,
      'Ningún lote publicado carece de imagen: la base demo no trae el caso. Se fuerza por SQL ' +
        'en la base local (UPDATE de la imagen de un lote) para verlo.',
    )
    await irAComparar(page, [idComparacion(sinFoto!), idComparacion(conFoto!)])
    await expect(page.getByRole('table').locator('thead').getByText('Sin foto')).toBeVisible()
  })
})

test.describe('/comparar: contenido', () => {
  test('cuatro secciones con su rowgroup, el precio una sola vez y sin valores del CRM sin traducir', async ({
    page,
  }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))
    const tabla = page.getByRole('table')

    const rotulos = await tabla.locator('th[scope="rowgroup"]').allTextContents()
    expect(rotulos.map((r) => r.trim())).toEqual([
      'Precio',
      'Disponibilidad',
      'Vehículo',
      'Condición de subasta',
    ])

    await expect(tabla.locator('thead').getByText(/\$us/u)).toHaveCount(0)
    const texto = (await tabla.textContent()) ?? ''
    for (const crudo of ['automatic', 'gasoline', 'plugin_hybrid', 'robotizada', 'secuencial']) {
      expect(texto).not.toContain(crudo)
    }
  })

  test('«No aplica» y «Sin dato» se dicen distinto', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))
    // La subasta tiene daño; el lote de oficina no lo tiene por origen.
    await expect(page.getByRole('table').getByText('No aplica').first()).toBeVisible()
  })
})

test.describe('/comparar: quitar, agregar y contactar', () => {
  test('Quitar con 2 lotes lleva al catálogo con el que queda marcado', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))
    await page.getByRole('link', { name: `Quitar ${dos[0]!.titulo} de la comparación` }).click()
    await expect(page).toHaveURL(/\/vehiculos\?comparar=/u)
    expect(decodeURIComponent(new URL(page.url()).searchParams.get('comparar') ?? '')).toBe(
      idComparacion(dos[1]!),
    )
  })

  test('Quitar con 3 lotes sigue en /comparar con los otros dos', async ({ page }) => {
    const { tres } = await dosYTresLotes()
    await irAComparar(page, tres.map(idComparacion))
    await page.getByRole('link', { name: `Quitar ${tres[1]!.titulo} de la comparación` }).click()
    await expect(page).toHaveURL(/\/comparar\?comparar=/u)
    await expect(page.getByRole('table', { name: 'Comparación de 2 vehículos' })).toBeVisible()
  })

  test('Agregar otro vehículo abre el catálogo con la selección y la bandeja', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))
    await page.getByRole('link', { name: 'Agregar otro vehículo' }).first().click()
    await expect(page).toHaveURL(/\/vehiculos\?comparar=/u)
    const marcados = new URL(page.url()).searchParams.get('comparar')?.split(',') ?? []
    expect(marcados).toEqual(dos.map(idComparacion))
    await expect(page.getByText('Comparando', { exact: true })).toBeVisible()
  })

  test('con 3 lotes no hay columna «Agregar» y se explica el máximo', async ({ page }) => {
    const { tres } = await dosYTresLotes()
    await irAComparar(page, tres.map(idComparacion))
    await expect(page.getByRole('link', { name: 'Agregar otro vehículo' })).toHaveCount(0)
    await expect(page.getByText('Máximo 3 vehículos. Quitá uno para sumar otro.')).toBeVisible()
  })

  test('con un solo lote redirige al catálogo y conserva ?comparar=', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await page.goto(`/comparar?comparar=${encodeURIComponent(idComparacion(dos[0]!))}`)
    await expect(page).toHaveURL(/\/vehiculos\?comparar=/u)
    expect(decodeURIComponent(new URL(page.url()).searchParams.get('comparar') ?? '')).toBe(
      idComparacion(dos[0]!),
    )
  })

  test('un botón de contacto por columna, ligado al lote de esa columna', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))
    const botones = page.getByRole('button', { name: 'Contactar asesor disponible' })
    await expect(botones).toHaveCount(dos.length)

    // El segundo botón corresponde a la segunda columna: el mensaje que arma
    // el RPC nombra ese lote.
    await botones.nth(1).click()
    const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
    await expect(confirmacion).toBeVisible()
    const enlace = await confirmacion
      .getByRole('link', { name: 'Abrir WhatsApp' })
      .getAttribute('href')
    expect(decodeURIComponent(enlace ?? '')).toContain(dos[1]!.titulo)
  })
})

test.describe('/comparar: solo lo que cambia, toque y teclado', () => {
  test('«Mostrar solo lo que cambia» oculta las filas que coinciden', async ({ page }) => {
    const { oficina, oficinaOtra } = await loteDeCadaOrigen()
    test.skip(
      oficina == null || oficinaOtra == null,
      'Hacen falta dos lotes de oficina (coinciden en «Origen»): cargar la base demo.',
    )
    await irAComparar(page, [idComparacion(oficina!), idComparacion(oficinaOtra!)])

    const coinciden = page.locator('tbody tr[data-coincide]')
    expect(await coinciden.count()).toBeGreaterThan(0)
    await expect(coinciden.first()).toBeVisible()

    const casilla = page.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' })
    await casilla.check()
    for (const fila of await coinciden.all()) await expect(fila).toBeHidden()
    const quedan = page.locator('tbody tr:not([data-coincide]):not([data-seccion])')
    expect(await quedan.count()).toBeGreaterThan(0)
    await expect(quedan.first()).toBeVisible()

    await casilla.uncheck()
    await expect(coinciden.first()).toBeVisible()
  })

  test('los controles del comparador miden 44 px de toque', async ({ page }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))

    const controles = [
      page.getByRole('link', { name: /^Quitar .* de la comparación$/u }).first(),
      page.getByRole('link', { name: 'Agregar otro vehículo' }).first(),
      page.getByRole('button', { name: 'Contactar asesor disponible' }).first(),
      page.getByRole('link', { name: 'Volver al catálogo' }),
      page.locator('label', { hasText: 'Mostrar solo lo que cambia' }),
    ]
    for (const control of controles) {
      const caja = await control.boundingBox()
      expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
    const quitar = await page
      .getByRole('link', { name: /^Quitar .* de la comparación$/u })
      .first()
      .boundingBox()
    expect(quitar?.width ?? 0).toBeGreaterThanOrEqual(44)
  })

  test('con teclado se llega a la casilla, a la región de la tabla y a Quitar, con foco visible', async ({
    page,
  }) => {
    const { dos } = await dosYTresLotes()
    await irAComparar(page, dos.map(idComparacion))

    const casilla = page.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' })
    const region = page.getByRole('region', { name: 'Comparación de 2 vehículos' })
    const quitar = page.getByRole('link', { name: `Quitar ${dos[0]!.titulo} de la comparación` })

    async function tabularHasta(destino: typeof casilla) {
      for (let intentos = 0; intentos < 80; intentos++) {
        if (await destino.evaluate((el) => el === document.activeElement)) return
        await page.keyboard.press('Tab')
      }
      throw new Error('el foco no llegó al control con el teclado')
    }

    for (const destino of [casilla, region, quitar]) {
      await tabularHasta(destino)
      await expect(destino).toBeFocused()
      expect(await destino.evaluate((el) => el.matches(':focus-visible'))).toBe(true)
    }
  })
})
