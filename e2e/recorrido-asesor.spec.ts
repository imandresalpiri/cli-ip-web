import { expect, test } from '@playwright/test'

// El recorrido de asesores (docs/PLAN.md, fase 2): /asesores → abrir un perfil
// → filtrar su inventario → contactar directo a esa persona → terminar en la
// pantalla de confirmación con `es_directo` (sin cuenta regresiva) y el
// WhatsApp de ese asesor, no de otro.
//
// Necesita al menos un asesor publicado con `public_whatsapp` en
// `web.asesores` — mismo requisito de datos que
// e2e/recorrido-contacto.spec.ts (docs/PENDIENTES-CRM.md, paso 0.c). Ver
// docs/ESTADO.md, «Descubierto sobre la marcha»: el locator de un link de nav
// necesita `exact: true` si puede colisionar con el logo por substring, y si
// `pnpm test:e2e` falla sin sentido, revisar que no quede un `pnpm start`
// viejo en el puerto 3001 (`ss -ltnp | grep 3001`).

const COPY_NO_DISPONIBLE = 'Este perfil no está disponible'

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

  await page.getByLabel('Origen').selectOption('usa')
  await expect(page).toHaveURL(/origen=usa/)

  await page.reload()
  await expect(page).toHaveURL(/origen=usa/)
  await expect(page.getByLabel('Origen')).toHaveValue('usa')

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
