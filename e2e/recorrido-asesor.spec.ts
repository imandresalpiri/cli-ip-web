import { expect, type Locator, type Page, test } from '@playwright/test'

// El recorrido de asesores (docs/PLAN.md, fase 2): /asesores → abrir un perfil
// → filtrar su inventario → contactar directo a esa persona → terminar en la
// pantalla de confirmación con `es_directo` (sin cuenta regresiva) y el
// WhatsApp de ese asesor, no de otro.
//
// Esta sesión pone al día el filtro de origen (era un `<select>`, hace
// varias sesiones que es un grupo de casillas — docs/ESTADO.md, «Encontrado
// de paso, sin tocar») y suma el filtrado del catálogo, uno de los tres
// recorridos de Playwright que `playwright.config.ts` marca como no
// negociables: `recorrido-contacto.spec.ts` dice en su docblock que lo cubre
// pero nunca llegó a ejercitarlo, y el panel de filtros se reescribió entero
// (estado pendiente + «Ver resultados», drawer en móvil) sin que ningún spec
// quedara al día. `/a/[handle]` y `/vehiculos` comparten el mismo componente
// de filtros (`design/direccion-de-arte.md`), así que el helper
// `panelFiltros` de abajo sirve para las dos rutas.
//
// Necesita al menos un asesor publicado con `public_whatsapp` en
// `web.asesores` — mismo requisito de datos que
// e2e/recorrido-contacto.spec.ts (docs/PENDIENTES-CRM.md, paso 0.c). Ver
// docs/ESTADO.md, «Descubierto sobre la marcha»: el locator de un link de nav
// necesita `exact: true` si puede colisionar con el logo por substring, y si
// `pnpm test:e2e` falla sin sentido, revisar que no quede un `pnpm start`
// viejo en el puerto 3001 (`ss -ltnp | grep 3001`).

const COPY_NO_DISPONIBLE = 'Este perfil no está disponible'

// El panel de filtros es el mismo `<form aria-label="Filtrar catálogo">` en
// escritorio (siempre visible, pegajoso) y en móvil (adentro de un
// `<dialog>` que abre el botón «Filtros», `md:hidden`) — nunca los dos a la
// vez, el servidor elige uno según `shared/dispositivo.ts`. Abrir el drawer
// solo si el botón está ahí deja un solo helper que sirve para las dos
// vistas, sin condicionar el test por el nombre del proyecto de Playwright.
async function panelFiltros(page: Page) {
  const botonFiltros = page.getByRole('button', { name: 'Filtros' })
  const panelDirecto = page.getByRole('form', { name: 'Filtrar catálogo' })
  // `isVisible()` no reintenta — a diferencia de un `expect(...).toBeVisible()`,
  // resuelve con el DOM de ese instante. Sin esperar antes a que uno de los
  // dos aparezca, un chequeo disparado mientras el panel todavía está
  // streameando (PPR) puede leer "ninguno de los dos está" y concluir mal
  // que estamos en escritorio.
  await expect(botonFiltros.or(panelDirecto)).toBeVisible()
  if (await botonFiltros.isVisible()) await botonFiltros.click()
  return panelDirecto
}

// Cada faceta es un `<details>`/`<summary>` nativo (design/direccion-de-arte.md,
// `/vehiculos`) — confirmado contra un snapshot real de Playwright, el
// `<summary>` no propaga su texto al nombre accesible del `<details>` (el
// `<details>` llega sin nombre al árbol de accesibilidad; el `<summary>` es
// un nodo aparte), así que `getByRole('group', { name: … })` nunca matchea.
// Se ubica por el texto del bloque entero en vez de por rol+nombre.
function faceta(scope: Locator, etiqueta: string): Locator {
  return scope.locator('details').filter({ hasText: etiqueta }).first()
}

// `panelFiltros` deja el drawer abierto en móvil (para poder mirar adentro).
// Cuando el test sigue interactuando con algo fuera del panel, hace falta
// cerrarlo primero: el `<dialog>` modal tapa el resto de la página y
// cualquier click ahí queda interceptado por su propio fondo.
async function cerrarPanelSiEsDrawer(page: Page) {
  const botonCerrar = page
    .getByRole('dialog', { name: 'Filtrar catálogo' })
    .getByRole('button', { name: 'Cerrar' })
  if (await botonCerrar.isVisible().catch(() => false)) await botonCerrar.click()
}

test('un visitante abre un perfil desde /asesores, filtra el inventario, contacta directo y el filtro sobrevive a recargar', async ({
  page,
}) => {
  await page.goto('/asesores')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  const filas = page.locator('a[href^="/a/"]')
  await expect(
    filas.first(),
    'No hay ningún asesor publicado con whatsapp en /asesores — sembrar uno en la base local antes de correr este spec (docs/PENDIENTES-CRM.md, paso 0.c).',
  ).toBeVisible()

  await filas.first().click()
  await expect(page).toHaveURL(/\/a\/[^/]+$/)

  const nombreAsesor = await page.getByRole('heading', { level: 1 }).textContent()

  const panel = await panelFiltros(page)
  const casillaUsa = faceta(panel, 'Origen').getByRole('checkbox', {
    name: /Subasta EE\. UU\./u,
  })
  await casillaUsa.check()
  await panel.getByRole('button', { name: 'Ver resultados' }).click()
  await expect(page).toHaveURL(/origen=usa/)

  await page.reload()
  await expect(page).toHaveURL(/origen=usa/)
  const panelTrasRecargar = await panelFiltros(page)
  await expect(
    faceta(panelTrasRecargar, 'Origen').getByRole('checkbox', { name: /Subasta EE\. UU\./u }),
  ).toBeChecked()
  await cerrarPanelSiEsDrawer(page)

  await page.getByRole('button', { name: /^Contactar a /u }).click()

  const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
  await expect(confirmacion).toBeVisible()
  await expect(confirmacion.getByText(/#WEB-/u)).toBeVisible()
  await expect(confirmacion.getByText(nombreAsesor!)).toBeVisible()

  // es_directo: un contacto que ya eligió a su asesor no consume turno ni
  // vence, así que nunca hay cuenta regresiva acá (a diferencia del botón
  // «Contactar asesor disponible» de e2e/recorrido-contacto.spec.ts).
  await expect(confirmacion.getByText(/Turno reservado hasta las/u)).toHaveCount(0)

  const enlaceWhatsApp = confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })
  await expect(enlaceWhatsApp).toHaveAttribute('href', /^https:\/\/wa\.me\//u)
})

test('dos perfiles de asesor distintos terminan con un WhatsApp distinto en la confirmación', async ({
  page,
}) => {
  await page.goto('/asesores')
  const hrefs = await page
    .locator('a[href^="/a/"]')
    .evaluateAll((enlaces) => enlaces.map((enlace) => enlace.getAttribute('href')))
  const handles = [...new Set(hrefs)]

  expect(
    handles.length,
    'Hacen falta al menos dos asesores publicados con whatsapp en la base local para este caso.',
  ).toBeGreaterThanOrEqual(2)

  async function contactarDesdePerfil(ruta: string) {
    await page.goto(ruta)
    await page.getByRole('button', { name: /^Contactar a /u }).click()
    const enlace = page
      .getByRole('dialog', { name: 'Contacto confirmado' })
      .getByRole('link', { name: 'Abrir WhatsApp' })
    const href = await enlace.getAttribute('href')
    await page.getByRole('button', { name: 'Cerrar' }).click()
    return href
  }

  const whatsappUno = await contactarDesdePerfil(handles[0]!)
  const whatsappDos = await contactarDesdePerfil(handles[1]!)
  expect(whatsappUno).not.toBe(whatsappDos)
})

test.describe('handle de asesor no disponible', () => {
  // Los tres casos dan el mismo 404 a propósito: la web nunca distingue si el
  // handle no existe, el asesor está despublicado o no tiene whatsapp — así
  // no delata que la persona existe (docs/PLAN.md, fase 2, «terminado
  // cuando»). El status HTTP de esta ruta es 200, no 404 — límite conocido de
  // Next con streaming bajo el layout raíz (docs/ESTADO.md) — por eso se
  // verifica el copy del body, no el código de estado.

  test('un handle inexistente da el 404 propio', async ({ page }) => {
    await page.goto('/a/este-handle-no-existe-en-ningun-seed')
    await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()
  })

  test('un handle despublicado da el mismo 404, sin filtrar que la persona existe', async ({
    page,
  }) => {
    // miguel-torrez: asesor real del seed local del CRM, calificado para
    // /asesores (role advisor, activo, no bloqueado, con handle) pero
    // dejado deliberadamente sin publicar para ejercitar justo este caso
    // (ip/supabase/seed/08_web_publica.sql).
    await page.goto('/a/miguel-torrez')
    await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()
  })

  test('un asesor publicado sin whatsapp da el mismo 404', async ({ page }) => {
    const handle = await buscarAsesorPublicadoSinWhatsapp()
    test.skip(
      handle == null,
      'No hay en la base local ningún asesor publicado (is_public_profile=true) con whatsapp nulo: ' +
        'web.asesores no filtra por whatsapp —ese filtro vive entero en infra/repositorios/asesores.ts—, ' +
        'así que hace falta un fixture así para ejercitar este caso de verdad. No se siembra acá porque ' +
        'el prompt de esta tarea lo prohíbe: sumado a docs/PENDIENTES-CRM.md para que el seed del CRM lo agregue.',
    )
    await page.goto(`/a/${handle}`)
    await expect(page.getByRole('heading', { name: COPY_NO_DISPONIBLE })).toBeVisible()
  })
})

test.describe('filtrado del catálogo (/vehiculos)', () => {
  // Las cuatro cosas que `docs/PLAN.md` (fase 1, "el filtrado del catálogo")
  // no negocia, en escritorio y en móvil. `panelFiltros` adapta cada test a
  // las dos vistas sin condicionar por proyecto — salvo el test del drawer,
  // que por definición no tiene equivalente en escritorio.

  test('un filtro se elige, se aplica con «Ver resultados» y sobrevive a recargar', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    const panel = await panelFiltros(page)
    await faceta(panel, 'Origen')
      .getByRole('checkbox', { name: /Catálogo China/u })
      .check()
    await panel.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page).toHaveURL(/origen=china/)
    await expect(
      page.getByRole('list', { name: 'Filtros activos' }).getByText('Catálogo China'),
    ).toBeVisible()

    await page.reload()
    await expect(page).toHaveURL(/origen=china/)
    const panelTrasRecargar = await panelFiltros(page)
    await expect(
      faceta(panelTrasRecargar, 'Origen').getByRole('checkbox', { name: /Catálogo China/u }),
    ).toBeChecked()
  })

  test('un cambio pendiente que nunca se aplica no llega a la URL ni a los chips', async ({
    page,
  }) => {
    await page.goto('/vehiculos')
    const panel = await panelFiltros(page)
    await faceta(panel, 'Origen')
      .getByRole('checkbox', { name: /Catálogo China/u })
      .check()

    // Sin tocar «Ver resultados»: el cambio queda en `pendiente`
    // (`useFiltrosPendientes`), nunca llega a la URL de `nuqs`.
    await expect(page).toHaveURL('/vehiculos')
    await expect(page.getByRole('list', { name: 'Filtros activos' })).toHaveCount(0)
  })

  test('en móvil el panel de filtros es un drawer, y adentro se aplica igual', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'movil',
      'El drawer de filtros solo existe bajo 768px — sin equivalente en escritorio.',
    )

    await page.goto('/vehiculos')
    const botonFiltros = page.getByRole('button', { name: 'Filtros' })
    await expect(botonFiltros).toBeVisible()
    await botonFiltros.click()

    const drawer = page.getByRole('dialog', { name: 'Filtrar catálogo' })
    await expect(drawer).toBeVisible()
    await faceta(drawer, 'Origen')
      .getByRole('checkbox', { name: /Catálogo China/u })
      .check()
    await drawer.getByRole('button', { name: 'Ver resultados' }).click()

    // «Ver resultados» aplica y además cierra el drawer, en el mismo click.
    await expect(drawer).not.toBeVisible()
    await expect(page).toHaveURL(/origen=china/)
  })

  test('la casilla de comparar en Rejilla suma a la bandeja, y la bandeja lleva a /comparar', async ({
    page,
  }) => {
    // `?vista=rejilla` explícito: manda por encima del default por
    // dispositivo en cualquier pantalla (`esquemas/filtros.ts`), así el test
    // no depende de qué vista trae cada proyecto de Playwright por defecto.
    await page.goto('/vehiculos?vista=rejilla')

    const primeraCasilla = page.getByRole('checkbox', { name: /^Comparar /u }).first()
    await expect(primeraCasilla).toBeVisible()
    await primeraCasilla.click()

    // El click navegó (son enlaces de servidor, no un checkbox de cliente):
    // relocalizar la siguiente casilla libre en la página ya recargada.
    const segundaCasilla = page
      .getByRole('checkbox', { name: /^Comparar /u, checked: false })
      .first()
    await segundaCasilla.click()

    const bandeja = page.getByText('Comparando', { exact: true })
    await expect(bandeja).toBeVisible()

    await page.getByRole('link', { name: 'Ver comparación' }).click()
    await expect(page).toHaveURL(/\/comparar/)
    await expect(page.getByRole('heading', { name: 'Comparar vehículos' })).toBeVisible()
  })
})

// Consulta de solo lectura contra `web.asesores` vía PostgREST, con las
// mismas credenciales públicas que usa el sitio (infra/supabase/publico.ts) —
// no es una consulta nueva del sitio, es la misma precondición de datos que
// ya declara el spec, hecha explícita para no adivinar un handle que no
// existe. Si en algún momento el seed del CRM agrega este fixture, el caso
// deja de saltarse solo.
async function buscarAsesorPublicadoSinWhatsapp(): Promise<string | null> {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL']
  const key = process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
  if (!url || !key) return null

  const respuesta = await fetch(`${url}/rest/v1/asesores?select=handle&whatsapp=is.null&limit=1`, {
    headers: { apikey: key, 'Accept-Profile': 'web' },
  })
  if (!respuesta.ok) return null

  const filas = (await respuesta.json()) as { handle: string }[]
  return filas[0]?.handle ?? null
}
