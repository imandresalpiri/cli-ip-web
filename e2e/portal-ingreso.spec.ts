import { expect, type Page, test } from '@playwright/test'

// Test obligatorio 1 de .claude/rules/portal.md: código válido + clave válida
// → entra y ve SU expediente. No alcanza con que la pantalla cargue: hay que
// afirmar que aparece lo que es de IPV-PRUEB y que no aparece nada de otro
// lead sembrado — web.portal_snapshot recibe el lead_id por parámetro, y la
// cookie es lo único que lo ata a un lead concreto.
//
// Suma el caso de IPV-CAMB2 (must_change_password=true, ver
// ip/supabase/seed/08_web_publica.sql): esa cuenta solo puede llegar a la
// pantalla de cambio de clave, nunca al expediente, ni siquiera navegando ahí
// a mano.

async function ingresar(page: Page, codigo: string, clave: string): Promise<void> {
  await page.goto('/mi-vehiculo')
  await page.getByLabel('Código de acceso').fill(codigo)
  await page.getByLabel('Clave').fill(clave)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

test('IPV-PRUEB entra y ve su expediente, no el de otro lead sembrado', async ({ page }) => {
  await ingresar(page, 'IPV-PRUEB', 'clave-de-prueba-1234')
  await expect(page).toHaveURL(/\/mi-vehiculo$/)

  await expect(page.getByText('Ford F-150')).toBeVisible()
  await expect(page.getByText('Chevrolet Silverado')).toBeVisible()

  // El Jeep Grand Cherokee es del lead de IPV-HDN29 (otro acceso sembrado).
  // Si apareciera acá, portal_snapshot estaría filtrando por otra cosa que no
  // es el lead_id verificado de la cookie.
  await expect(page.getByText('Jeep Grand Cherokee')).toHaveCount(0)
})

test('IPV-CAMB2 solo puede llegar a la pantalla de cambio de clave', async ({ page }) => {
  await ingresar(page, 'IPV-CAMB2', 'cambiame1')
  await expect(page).toHaveURL(/\/mi-vehiculo\/clave$/)

  // Navegar a mano al expediente no sortea el guard: ni la página
  // (src/app/mi-vehiculo/page.tsx) ni src/proxy.ts dejan pasar una sesión con
  // debeCambiarClave=true.
  await page.goto('/mi-vehiculo')
  await expect(page).toHaveURL(/\/mi-vehiculo\/clave$/)
})
