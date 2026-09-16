import { expect, type Locator, type Page } from '@playwright/test'

// Compartido entre e2e/recorrido-asesor.spec.ts y e2e/recorrido-catalogo.spec.ts:
// las dos rutas (`/vehiculos` y `/a/[handle]`) reusan el mismo panel de
// filtros (`design/direccion-de-arte.md`), así que un solo helper sirve para
// las dos — y para escritorio y móvil a la vez.

// El panel de filtros es el mismo `<form aria-label="Filtrar catálogo">` en
// escritorio (siempre visible, pegajoso) y en móvil (adentro de un
// `<dialog>` que abre el botón «Filtros», `md:hidden`) — nunca los dos a la
// vez, el servidor elige uno según `shared/dispositivo.ts`. Abrir el drawer
// solo si el botón está ahí deja un solo helper que sirve para las dos
// vistas, sin condicionar el test por el nombre del proyecto de Playwright.
export async function panelFiltros(page: Page) {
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
export function faceta(scope: Locator, etiqueta: string): Locator {
  return scope.locator('details').filter({ hasText: etiqueta }).first()
}

// `panelFiltros` deja el drawer abierto en móvil (para poder mirar adentro).
// Cuando el test sigue interactuando con algo fuera del panel, hace falta
// cerrarlo primero: el `<dialog>` modal tapa el resto de la página y
// cualquier click ahí queda interceptado por su propio fondo.
export async function cerrarPanelSiEsDrawer(page: Page) {
  const botonCerrar = page
    .getByRole('dialog', { name: 'Filtrar catálogo' })
    .getByRole('button', { name: 'Cerrar' })
  if (await botonCerrar.isVisible().catch(() => false)) await botonCerrar.click()
}
