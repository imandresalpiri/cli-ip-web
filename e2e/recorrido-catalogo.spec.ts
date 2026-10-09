import { expect, type Page, test } from '@playwright/test'
import { faceta, panelFiltros } from './ayudas-panel-filtros'

// Cierre del rediseño del inventario (docs/PLAN.md): el buscador, las tres
// vistas en /a/[handle], la faceta de precio renombrada y la franja de
// transparencia — las cuatro se reescribieron en sesiones recientes
// (docs/ESTADO.md, docs/DECISIONES.md 2026-09-16) sin que ningún spec de
// Playwright quedara al día. Reusa los helpers de
// `e2e/ayudas-panel-filtros.ts`, los mismos que `recorrido-asesor.spec.ts`.
//
// `Toyota` es un término real de búsqueda, no inventado: de los 26 lotes
// publicados de la base local hoy (8 usa, 4 china, 14 oficina), varios `usa`
// (Prius, Hilux ×2, RAV4, Corolla) llevan esa marca en el título —
// confirmado contra la base local antes de escribir el spec.

function buscador(page: Page) {
  return page.getByRole('searchbox', { name: 'Buscar por título, marca o modelo' })
}

// Consulta de solo lectura contra `web.asesores`/`web.vehiculos` vía
// PostgREST, con las mismas credenciales públicas que usa el sitio
// (infra/supabase/publico.ts) — mismo criterio que
// `buscarAsesorPublicadoSinWhatsapp` de recorrido-asesor.spec.ts.
async function primeraRutaAsesorPublicado(): Promise<string> {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL']
  const key = process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
  if (!url || !key)
    throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL/_PUBLISHABLE_KEY en el entorno.')

  const respuesta = await fetch(
    `${url}/rest/v1/asesores?select=handle&whatsapp=not.is.null&order=handle&limit=1`,
    {
      headers: { apikey: key, 'Accept-Profile': 'web' },
    },
  )
  const filas = (await respuesta.json()) as { handle: string }[]
  if (!filas[0]) throw new Error('No hay ningún asesor publicado en la base local para este test.')
  return `/a/${filas[0].handle}`
}

// Decisión explícita, no dejada implícita: hoy, tras un `supabase db reset`
// local, los 26 lotes publicados (8 usa, 4 china, 14 oficina) tienen
// `precio_usd` no nulo — confirmado contra la base local, no solo contra el
// comentario de docs/ESTADO.md sobre los 8 de usa. No se siembra acá un lote
// sin precio para forzar el caso: el seed vive en otro repositorio
// (`../ip/supabase/seed/08_web_publica.sql`), y tocarlo es una decisión de
// ese repositorio, fuera de esta tarea — mismo precedente que ya agregó ahí
// el sexto y séptimo código del portal, pero no una autorización para
// repetirlo desde acá sin que alguien lo pida. Queda anotado en
// docs/PENDIENTES-CRM.md y los dos casos que lo necesitan se saltan solos con
// un mensaje explícito, mismo criterio que el asesor sin whatsapp de
// recorrido-asesor.spec.ts — no es un fallo silencioso.
async function buscarLotePublicadoSinPrecio(): Promise<{
  origen: string
  slug: string
  titulo: string
} | null> {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL']
  const key = process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
  if (!url || !key) return null

  const respuesta = await fetch(
    `${url}/rest/v1/vehiculos?select=origen,slug,titulo&precio_usd=is.null&limit=1`,
    { headers: { apikey: key, 'Accept-Profile': 'web' } },
  )
  if (!respuesta.ok) return null

  const filas = (await respuesta.json()) as { origen: string; slug: string; titulo: string }[]
  return filas[0] ?? null
}

test.describe('el buscador del catálogo (/vehiculos)', () => {
  test('se escribe en el buscador y no navega hasta enviar', async ({ page }) => {
    await page.goto('/vehiculos')
    await buscador(page).fill('Toyota')
    await expect(page).toHaveURL('/vehiculos')
    await expect(page.getByRole('list', { name: 'Filtros activos' })).toHaveCount(0)
  })

  test('aplicado con Enter, sobrevive a recargar', async ({ page }) => {
    await page.goto('/vehiculos')
    await buscador(page).fill('Toyota')
    await buscador(page).press('Enter')
    await expect(page).toHaveURL(/q=Toyota/)

    await page.reload()
    await expect(page).toHaveURL(/q=Toyota/)
    await expect(buscador(page)).toHaveValue('Toyota')
  })

  test('combinado con una faceta, los dos quedan en la URL y en los chips, y sobreviven a recargar', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    await buscador(page).fill('Toyota')
    await buscador(page).press('Enter')
    await expect(page).toHaveURL(/q=Toyota/)

    const panel = await panelFiltros(page)
    await faceta(panel, 'Origen')
      .getByRole('checkbox', { name: /Subasta EE\. UU\./u })
      .check()
    await panel.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page).toHaveURL(/origen=usa/)
    await expect(page).toHaveURL(/q=Toyota/)

    const chips = page.getByRole('list', { name: 'Filtros activos' })
    await expect(chips.getByText('Subasta EE. UU.')).toBeVisible()
    await expect(chips.getByText('«Toyota»')).toBeVisible()

    await page.reload()
    await expect(page).toHaveURL(/origen=usa/)
    await expect(page).toHaveURL(/q=Toyota/)
    await expect(buscador(page)).toHaveValue('Toyota')
    const panelTrasRecargar = await panelFiltros(page)
    await expect(
      faceta(panelTrasRecargar, 'Origen').getByRole('checkbox', { name: /Subasta EE\. UU\./u }),
    ).toBeChecked()
  })

  test('una búsqueda enviada desde la página 3 vuelve a la página 1', async ({ page }) => {
    await page.goto('/vehiculos?pagina=3')
    await buscador(page).fill('Toyota')
    await buscador(page).press('Enter')
    await expect(page).toHaveURL(/q=Toyota/)
    await expect(page).not.toHaveURL(/pagina=3/)
  })

  test('una búsqueda con coma y paréntesis no rompe la consulta', async ({ page }) => {
    await page.goto('/vehiculos')
    await buscador(page).fill('Toyota, (2020)')
    await buscador(page).press('Enter')

    // Sin error de servidor ni página rota: la barra de controles sigue
    // montada, y el chip conserva el término completo, coma y paréntesis
    // intactos — `entities/vehiculo/busqueda.ts` los escapa para PostgREST en
    // vez de despojarlos (docs/DECISIONES.md, 2026-09-16).
    await expect(buscador(page)).toBeVisible()
    await expect(
      page.getByRole('list', { name: 'Filtros activos' }).getByText('«Toyota, (2020)»'),
    ).toBeVisible()
  })

  test('una búsqueda sin resultados cae en el estado vacío, con la opción de contactar', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    await buscador(page).fill('zzz-no-existe-ningun-lote-con-esto-12345')
    await buscador(page).press('Enter')

    await expect(page.getByText('Sin resultados')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Quitar filtros' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Buscalo por mí' })).toBeVisible()
  })
})

test.describe('las tres vistas de /a/[handle] nunca muestran comparador — a diferencia de las tres de /vehiculos', () => {
  test('las tres se alcanzan desde el selector', async ({ page }) => {
    const ruta = await primeraRutaAsesorPublicado()
    await page.goto(ruta)

    const selector = page.getByRole('navigation', { name: 'Vista del catálogo' })
    for (const etiqueta of ['Lista', 'Tabla', 'Rejilla']) {
      await selector.getByRole('link', { name: etiqueta }).click()
      // Rejilla es el default: su enlace no escribe `vista=` en la URL.
      if (etiqueta === 'Rejilla') {
        await expect(page).not.toHaveURL(/vista=/)
      } else {
        await expect(page).toHaveURL(new RegExp(`vista=${etiqueta.toLowerCase()}`))
      }
      await expect(selector.getByRole('link', { name: etiqueta })).toHaveAttribute(
        'aria-current',
        'true',
      )
    }
  })

  for (const vista of ['tabla', 'rejilla', 'lista']) {
    test(`la vista ${vista} no muestra casilla de comparar ni bandeja`, async ({ page }) => {
      const ruta = await primeraRutaAsesorPublicado()
      await page.goto(`${ruta}?vista=${vista}`)
      await expect(page.getByRole('checkbox', { name: /^Comparar /u })).toHaveCount(0)
      await expect(page.getByText('Comparando', { exact: true })).toHaveCount(0)
    })
  }

  // Lista también compara desde el paso 7 del plan del catálogo
  // (`design/arquitectura-informacion-catalogo.md`, C.1): quien lee en Lista
  // ya no tiene que cambiar de vista para marcar un lote.
  for (const vista of ['rejilla', 'lista', 'tabla']) {
    test(`la vista ${vista} de /vehiculos sí muestra la casilla de comparar`, async ({ page }) => {
      await page.goto(`/vehiculos?vista=${vista}`)
      await expect(page.getByRole('checkbox', { name: /^Comparar /u }).first()).toBeVisible()
    })
  }
})

test.describe('la faceta de precio «Puesto en Bolivia (USD)»', () => {
  test('se llama así, con los campos Desde y Hasta', async ({ page }) => {
    await page.goto('/vehiculos')
    const panel = await panelFiltros(page)
    const precio = faceta(panel, 'Puesto en Bolivia (USD)')
    await expect(precio).toBeVisible()
    await expect(precio.getByLabel('Desde')).toBeVisible()
    await expect(precio.getByLabel('Hasta')).toBeVisible()
  })

  test('la casilla «Incluir lotes sin precio publicado» aparece recién con un rango puesto', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    const panel = await panelFiltros(page)
    const precio = faceta(panel, 'Puesto en Bolivia (USD)')
    const checkboxIncluir = precio.getByRole('checkbox', {
      name: 'Incluir lotes sin precio publicado',
    })
    await expect(checkboxIncluir).toHaveCount(0)

    await precio.getByLabel('Desde').fill('5000')
    await expect(checkboxIncluir).toBeVisible()
    await expect(checkboxIncluir).toBeChecked()
  })

  test('destildarla saca de verdad al lote sin precio de los resultados', async ({ page }) => {
    const lote = await buscarLotePublicadoSinPrecio()
    test.skip(
      lote == null,
      'No hay en la base local ningún lote publicado con precio_usd nulo: sembrar uno ' +
        '(docs/PENDIENTES-CRM.md) antes de correr este caso.',
    )

    await page.goto('/vehiculos')
    const panel = await panelFiltros(page)
    const precio = faceta(panel, 'Puesto en Bolivia (USD)')
    // Un rango que cubre cualquier precio real del inventario: lo único que
    // decide si el lote sin precio entra o no es la casilla, no el rango.
    await precio.getByLabel('Desde').fill('0')
    await precio.getByLabel('Hasta').fill('999999')
    const checkboxIncluir = precio.getByRole('checkbox', {
      name: 'Incluir lotes sin precio publicado',
    })
    await expect(checkboxIncluir).toBeChecked()
    await panel.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page.getByText(lote!.titulo).first()).toBeVisible()

    const panelTrasAplicar = await panelFiltros(page)
    await faceta(panelTrasAplicar, 'Puesto en Bolivia (USD)')
      .getByRole('checkbox', { name: 'Incluir lotes sin precio publicado' })
      .uncheck()
    await panelTrasAplicar.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page.getByText(lote!.titulo)).toHaveCount(0)
  })
})

test.describe('«Consultar precio» para un lote sin precio_usd', () => {
  // Mismo fixture faltante y misma decisión que la casilla de arriba: se
  // salta solo hasta que exista un lote publicado sin precio.
  test('se muestra como ancla, nunca $0 ni un guion', async ({ page }) => {
    const lote = await buscarLotePublicadoSinPrecio()
    test.skip(
      lote == null,
      'No hay en la base local ningún lote publicado con precio_usd nulo (docs/PENDIENTES-CRM.md). ' +
        'La lógica de "Consultar precio" ya tiene test de componente en shared/precio.test.ts y ' +
        'shared/ui/tarjeta-vehiculo.test.tsx, que sí simulan precioUsd: null — lo que falta acá es ' +
        'el dato real para la vuelta completa por HTTP.',
    )

    await page.goto('/vehiculos?vista=rejilla')
    const fila = page.locator('li').filter({
      has: page.locator(`a[href="/vehiculos/${lote!.origen}/${lote!.slug}"]`),
    })
    await expect(fila.getByText('Consultar precio')).toBeVisible()
  })
})

test.describe('franja «¿Qué incluye puesto en Bolivia?»', () => {
  function franja(page: Page) {
    return page.getByRole('heading', { name: '¿Qué incluye puesto en Bolivia?', level: 2 })
  }

  test('está al pie de /vehiculos', async ({ page }) => {
    await page.goto('/vehiculos')
    await expect(franja(page)).toBeVisible()
  })

  test('no está en /a/[handle]', async ({ page }) => {
    const ruta = await primeraRutaAsesorPublicado()
    await page.goto(ruta)
    await expect(franja(page)).toHaveCount(0)
  })

  test('no está en home', async ({ page }) => {
    await page.goto('/')
    await expect(franja(page)).toHaveCount(0)
  })
})
