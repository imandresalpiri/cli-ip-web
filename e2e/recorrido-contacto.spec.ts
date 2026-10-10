import { expect, test } from '@playwright/test'

// El recorrido que no se negocia (docs/PLAN.md, fase 1): home → filtrar el
// catálogo → abrir una ficha → contactar → terminar con un enlace a WhatsApp.
//
// Necesita el esquema `web` expuesto en PostgREST y al menos un vehículo
// público con un asesor con `public_whatsapp` (docs/PENDIENTES-CRM.md, paso 0).
// Mientras el backend no esté conectado con datos reales, este spec falla en
// el paso de abrir una ficha porque el catálogo está vacío — es el estado
// esperado, no un bug de la web. Ver docs/ESTADO.md.
test('un visitante filtra el catálogo, abre una ficha y contacta a un asesor', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  // { exact: true }: sin esto, "Vehículos" matchea por substring y también
  // encuentra el link del logo ("El Importador de vehículos — inicio"). Con
  // exact, matchea el de la nav principal Y el del pie de página — .first()
  // toma el de la nav, que es el que está visible sin hacer scroll.
  await page.getByRole('link', { name: 'Vehículos', exact: true }).first().click()
  await expect(page).toHaveURL(/\/vehiculos$/)

  const primeraFicha = page.locator('a[href^="/vehiculos/"]').first()
  await expect(primeraFicha).toBeVisible()
  await primeraFicha.click()
  await expect(page).toHaveURL(/\/vehiculos\/(usa|china|oficina)\/[^/]+$/)

  await page.getByRole('button', { name: 'Contactar asesor disponible' }).click()

  const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
  await expect(confirmacion).toBeVisible()
  await expect(confirmacion.getByText(/#WEB-/)).toBeVisible()

  const enlaceWhatsApp = confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })
  await expect(enlaceWhatsApp).toHaveAttribute('href', /^https:\/\/wa\.me\//)
})

test('el mismo recorrido, solo con teclado: abrir, operar, cerrar con Escape y volver', async ({
  page,
}) => {
  await page.goto('/')

  // Sin mouse: tabular hasta que el foco llegue al botón de contacto. Sin un
  // número fijo de tabs — depende de cuántos enlaces tenga la nav ese día —
  // con un tope para no colgar el test si el botón desaparece de la página.
  // La home tiene dos botones con este nombre: el del hero y, más abajo, el de
  // la hoja de condición. El recorrido con teclado usa el primero que se alcanza.
  const botonContacto = page
    .getByRole('region', { name: /El daño, el título y el precio/u })
    .getByRole('button', { name: 'Contactar asesor disponible' })
  for (let intentos = 0; intentos < 20; intentos++) {
    if (await botonContacto.evaluate((el) => el === document.activeElement)) break
    await page.keyboard.press('Tab')
  }
  await expect(botonContacto).toBeFocused()

  await page.keyboard.press('Enter')

  const confirmacion = page.getByRole('dialog', { name: 'Contacto confirmado' })
  await expect(confirmacion).toBeVisible()

  // Operar los dos controles del modal por teclado, en el orden en que el
  // propio `<dialog>` los ordena al abrir (el foco entra en el primero).
  const enlaceWhatsApp = confirmacion.getByRole('link', { name: 'Abrir WhatsApp' })
  const botonCerrar = confirmacion.getByRole('button', { name: 'Cerrar' })
  await expect(enlaceWhatsApp).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(botonCerrar).toBeFocused()

  // Trampa de foco: seguir tabulando no puede sacar el foco a contenido de
  // detrás del modal (cabecera, pie, el resto de la página) — <dialog> con
  // showModal() puede pasar transitoriamente por <body> al envolver de un
  // extremo al otro, y eso no cuenta como fuga: lo que importa es que nunca
  // aterriza en un elemento real de la página.
  //
  // `dialog[open]`, no `dialog`: desde que la cabecera pliega su menú móvil
  // en un `<dialog aria-label="Menú">` propio (`secciones/global/menu-movil.tsx`),
  // ese segundo `<dialog>` vive siempre en el DOM, cerrado, en cualquier
  // ancho — `document.querySelector('dialog')` sin filtro agarraba ese
  // primero (aparece antes en el documento, en la cabecera) en vez del de
  // confirmación, y cualquier foco real dentro del modal abierto se leía como
  // fuga. `showModal()` es el único que agrega el atributo `open` en el
  // `<dialog>` que de verdad está activo.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    const fugaAContenido = await page.evaluate(() => {
      const el = document.activeElement
      const dentroDelDialogo = document.querySelector('dialog[open]')?.contains(el)
      const esBody = el === document.body
      return !dentroDelDialogo && !esBody
    })
    expect(fugaAContenido).toBe(false)
  }

  await page.keyboard.press('Escape')
  await expect(confirmacion).not.toBeVisible()

  // El foco vuelve al botón que abrió el modal, no se pierde en <body>.
  await expect(botonContacto).toBeFocused()
})

test('dos visitantes distintos reciben asesores distintos', async ({ browser }) => {
  const contextoUno = await browser.newContext()
  const contextoDos = await browser.newContext()
  const paginaUno = await contextoUno.newPage()
  const paginaDos = await contextoDos.newPage()

  await paginaUno.goto('/')
  await paginaDos.goto('/')
  // `.first()`: el del hero (la hoja de condición repite el botón más abajo).
  await paginaUno.getByRole('button', { name: 'Contactar asesor disponible' }).first().click()
  await paginaDos.getByRole('button', { name: 'Contactar asesor disponible' }).first().click()

  const referenciaUno = await paginaUno
    .getByRole('dialog', { name: 'Contacto confirmado' })
    .getByText(/#WEB-/)
    .textContent()
  const referenciaDos = await paginaDos
    .getByRole('dialog', { name: 'Contacto confirmado' })
    .getByText(/#WEB-/)
    .textContent()

  expect(referenciaUno).not.toBe(referenciaDos)

  await contextoUno.close()
  await contextoDos.close()
})
