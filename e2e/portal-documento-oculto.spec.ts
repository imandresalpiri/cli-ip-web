import { expect, test } from '@playwright/test'
import { idDocumentoPorTipo, storagePathDeDocumento } from './portal-db'
import { iniciarSesionPortal } from './portal-helpers'

// Test obligatorio 5 de .claude/rules/portal.md: un documento marcado como
// no visible no aparece, y su URL firmada no se genera.
//
// El caso ya está sembrado: el «Checklist de alistamiento» de la Ford F-150
// de IPV-PRUEB es de un tipo permitido (document_types.is_client_visible_allowed
// = true) y pertenece a ese lead, pero is_client_visible = false a propósito
// (../ip/supabase/seed/05_logistica_ops.sql). Su id sale de la base por
// portal-db.ts, no del snapshot: por diseño, un documento invisible NUNCA
// aparece en la respuesta de web.portal_snapshot, así que no hay forma
// legítima de conseguir su id llamando al RPC — ver el comentario de
// portal-db.ts para por qué leer la base acá, desde e2e/, es distinto a que
// el sitio lo hiciera.
//
// web.portal_document_path (../ip/supabase/migrations/
// 20260912170000_web_portal_document_path.sql) une con AND cuatro
// condiciones —no borrado, is_client_visible, tipo permitido, pertenencia
// del vehículo al lead— y devuelve CERO filas si falta cualquiera, sin
// distinguir cuál. Eso significa que este documento (falla solo por
// is_client_visible) toma el mismo camino, a nivel de base, que un uuid que
// no existe en absoluto: ninguno de los dos llega nunca a
// `createSignedUrl()` (infra/supabase/portal/documentos.ts) porque la
// función SQL ya devolvió cero filas antes de intentarlo. Por eso la
// tercera afirmación de este test no es «inspeccioné el servidor y no vi
// una firma» —imposible desde afuera—, sino la mejor prueba negra posible:
// las dos respuestas son BYTE A BYTE la misma (mismo status, mismo destino,
// mismo cuerpo), y una de ellas es para un id que no existe en ninguna
// tabla, así que no pudo haber generado una URL firmada. Si el documento
// oculto hubiera tomado un camino distinto —aunque sea uno que también
// termine en el mismo HTTP visible—, sería una coincidencia extraordinaria
// que además contradice la lectura de la función SQL de arriba. Se suma,
// además, que el cuerpo de ninguna de las dos respuestas contiene el
// storage_path real ni el nombre del bucket, como cinturón sobre el
// tirante.

const VEHICULO_F150 = 'd0000000-0000-0000-0000-000000000060'
const TIPO_DOCUMENTO_OCULTO = 'Checklist de alistamiento'
const UUID_INVENTADO = '00000000-0000-0000-0000-000000000000'

test.describe('documento marcado como no visible', () => {
  test('no aparece en el expediente del lead dueño', async ({ page }) => {
    await page.goto('/mi-vehiculo')
    await page.getByLabel('Código de acceso').fill('IPV-PRUEB')
    await page.getByLabel('Clave').fill('clave-de-prueba-1234')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/mi-vehiculo$/)

    await expect(page.getByText(TIPO_DOCUMENTO_OCULTO)).toHaveCount(0)
  })

  test('pedirlo por su id da la misma respuesta que un uuid inventado, sin rastro de storage', async ({
    request,
  }) => {
    const documentoOcultoId = idDocumentoPorTipo(VEHICULO_F150, TIPO_DOCUMENTO_OCULTO)
    const storagePathReal = storagePathDeDocumento(documentoOcultoId)

    const cookieValida = await iniciarSesionPortal(request, 'IPV-PRUEB', 'clave-de-prueba-1234')
    if (!cookieValida) throw new Error('No se pudo loguear con IPV-PRUEB para este test.')

    async function pedirDocumento(id: string) {
      // La cookie válida ya quedó en el jar de `request` tras el login de
      // arriba (mismo contexto, sin manipular nada) — no hace falta mandarla
      // a mano.
      const respuesta = await request.get(`/mi-vehiculo/documentos/${id}`, { maxRedirects: 0 })
      return {
        status: respuesta.status(),
        location: respuesta.headersArray().find((c) => c.name.toLowerCase() === 'location')?.value,
        body: await respuesta.text(),
      }
    }

    const oculto = await pedirDocumento(documentoOcultoId)
    const inventado = await pedirDocumento(UUID_INVENTADO)

    expect(oculto.status).toBe(inventado.status)
    expect(oculto.location).toBe(inventado.location)
    expect(oculto.body).toBe(inventado.body)

    for (const resultado of [oculto, inventado]) {
      expect(resultado.body).not.toContain(storagePathReal)
      expect(resultado.body).not.toContain('vehicle-files')
      expect(resultado.location ?? '').not.toContain('token=')
      expect(resultado.location ?? '').not.toContain('supabase.co')
    }
  })
})
