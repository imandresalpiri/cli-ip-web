import { expect, test } from '@playwright/test'
import { NOMBRE_COOKIE_SESION } from '../src/infra/supabase/portal/cookie'
import { firmarSesion, VIDA_SESION_SEGUNDOS } from '../src/infra/supabase/portal/sesion'
import { iniciarSesionPortal } from './portal-helpers'

// Test obligatorio 4 de .claude/rules/portal.md: una cookie manipulada no
// abre nada. Las tres formas de manipularla tienen que dar la MISMA
// respuesta — ninguna puede filtrar en la respuesta cuál de las tres fue.
//
// web.portal_snapshot recibe el lead_id por parámetro; la cookie firmada es
// lo único que ata la sesión a un lead concreto. Tocar el payload sin volver
// a firmar (un atacante no tiene CLIENT_SESSION_SECRET) rompe la firma igual
// que alterarla directamente — las dos caen por el mismo camino de
// verificarSesion() en src/infra/supabase/portal/sesion.ts, y por diseño
// leerSesionActual() simplemente devuelve null: la página no redirige a
// ningún lado especial, muestra el mismo formulario de ingreso anónimo que
// vería cualquiera sin cookie.

const BASE_URL = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3001'

type PayloadSesion = { lid: string; n: string; c: boolean; exp: number }

test('firma alterada, lead_id cambiado y cookie vencida no abren nada, y dan la misma respuesta', async ({
  playwright,
}) => {
  // Contexto propio y descartable para el login legítimo: si se reusara el
  // contexto que después manda las cookies tamperadas, su jar de cookies ya
  // tendría la cookie válida guardada y podría terminar mandándola junto a
  // la manipulada en el mismo header, invalidando la prueba.
  const contextoPropio = await playwright.request.newContext({ baseURL: BASE_URL })
  const cookieValida = await iniciarSesionPortal(
    contextoPropio,
    'IPV-PRUEB',
    'clave-de-prueba-1234',
  )
  await contextoPropio.dispose()
  if (!cookieValida) {
    throw new Error('No se pudo loguear con IPV-PRUEB para armar la cookie base de este test.')
  }

  const corte = cookieValida.indexOf('.')
  const carga = cookieValida.slice(0, corte)
  const firma = cookieValida.slice(corte + 1)

  // 1. Firma alterada: mismo payload, un carácter distinto en la firma. Se
  // cambia el PRIMERO, no el último: el HMAC mide 32 bytes y su base64url
  // 43 caracteres, y el último sólo aporta 4 bits (los otros 2 se descartan),
  // así que cambiar «A» por «B» ahí decodifica a los mismos bytes y la firma
  // seguiría siendo válida (1 de cada 16 cookies). El primero aporta los 6.
  const inicial = firma[0]
  const firmaAlterada = (inicial === 'A' ? 'B' : 'A') + firma.slice(1)
  const cookieFirmaAlterada = `${carga}.${firmaAlterada}`

  // 2. lead_id cambiado por el de otro lead sembrado (IPV-2V3MQ), sin volver
  // a firmar — un atacante no tiene el secreto para hacerlo bien.
  const payload = JSON.parse(Buffer.from(carga, 'base64url').toString('utf8')) as PayloadSesion
  const cargaOtroLead = Buffer.from(
    JSON.stringify({ ...payload, lid: 'c0000000-0000-0000-0000-000000000047' }),
  ).toString('base64url')
  const cookieLeadCambiado = `${cargaOtroLead}.${firma}`

  // 3. Cookie vencida: sí firmada con el secreto real —no hay forma de
  // fabricar esto tamperando una cookie válida, la única diferencia es el
  // `exp`—, pero con una fecha de emisión de hace más de las 2 horas de vida.
  const secreto = process.env['CLIENT_SESSION_SECRET']
  if (!secreto) {
    throw new Error(
      'CLIENT_SESSION_SECRET no está en el proceso de Playwright — revisar .env.local ' +
        '(en CI, el env: del job "e2e" en .github/workflows/ci.yml).',
    )
  }
  const haceRato = new Date(Date.now() - (VIDA_SESION_SEGUNDOS + 60) * 1000)
  const cookieVencida = firmarSesion(
    { leadId: payload.lid, nombre: payload.n, debeCambiarClave: payload.c },
    secreto,
    haceRato,
  )

  const contextoAtacante = await playwright.request.newContext({ baseURL: BASE_URL })
  const resultados = await Promise.all(
    [cookieFirmaAlterada, cookieLeadCambiado, cookieVencida].map(async (cookie) => {
      const respuesta = await contextoAtacante.get('/mi-vehiculo', {
        headers: { cookie: `${NOMBRE_COOKIE_SESION}=${cookie}` },
        maxRedirects: 0,
      })
      return {
        status: respuesta.status(),
        setCookie: respuesta.headersArray().find((c) => c.name.toLowerCase() === 'set-cookie')
          ?.value,
        body: await respuesta.text(),
      }
    }),
  )
  await contextoAtacante.dispose()

  const primero = resultados[0]!
  for (const resultado of resultados) {
    expect(resultado.status).toBe(200)
    expect(resultado.setCookie).toBeUndefined()
    expect(resultado.body).not.toContain('Ford F-150')
    expect(resultado.body).toBe(primero.body)
  }
})
