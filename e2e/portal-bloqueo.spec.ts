import { expect, test } from '@playwright/test'
import { resetearAccesoPortal } from './portal-db'

// Test obligatorio 3 de .claude/rules/portal.md: cinco intentos fallidos
// bloquean el acceso 15 minutos. La afirmación que portal.md nombra
// explícitamente, y la que importa, es la segunda: mientras dure el
// bloqueo, NI SIQUIERA LA CLAVE CORRECTA entra. Si el bloqueo solo se
// evaluara después de comparar la clave, no serviría de nada —
// web.portal_login() (ip/supabase/migrations/20260907123007_remote_schema.sql)
// chequea `locked_until` ANTES de `extensions.crypt(...)`.
//
// Consecuencia de ese orden: el propio quinto intento —el que hace que
// `failed_attempts` llegue a 5 y recién ahí fija `locked_until`— se ve
// IGUAL que los cuatro anteriores, porque la función lee `locked_until` al
// principio de la llamada, antes de escribirlo. La prueba de que bloqueó no
// está en la respuesta del quinto intento: está en que el sexto, con la
// clave correcta, deja de entrar. Por eso este test no hace una aserción
// separada de "el quinto intento bloquea" — la única señal observable desde
// afuera es el efecto sobre el intento siguiente.
//
// De paso, se confirma una tercera cosa: la respuesta del bloqueo es
// indistinguible de la de una clave incorrecta corriente.
// portal-ingreso-fallido.spec.ts (test 2) ya prueba esto contra IPV-BLQD2,
// un acceso sembrado YA bloqueado; acá se confirma sobre un bloqueo que
// esta misma corrida acaba de producir con intentos reales — el camino real
// que un atacante recorrería.
//
// IPV-TRABA es un séptimo acceso sembrado (ip/supabase/seed/
// 08_web_publica.sql) que existe para un solo propósito: este test lo
// bloquea con cinco intentos fallidos reales y después lo devuelve a su
// estado. Por eso nada más puede usarlo: si otro test entra con él, el
// bloqueo lo rompe. Se bloquea vía la app, nunca escribiendo
// `failed_attempts` a mano — lo que se prueba acá es el contador de
// `web.portal_login`, no la aritmética.

const CODIGO = 'IPV-TRABA'
const CLAVE = 'trabame1'
const CLAVE_INCORRECTA = 'esta-clave-esta-mal'

// El reseteo va en los DOS extremos, no solo al terminar. Si una corrida
// anterior se interrumpió a mitad del quinto intento, el acceso quedó
// bloqueado, y sin este reseteo de arranque la suite entera tendría que
// esperar 15 minutos antes de poder volver a correr — justo lo que se busca
// evitar.
test.beforeEach(() => {
  resetearAccesoPortal(CODIGO)
})

test.afterEach(() => {
  resetearAccesoPortal(CODIGO)
})

type Respuesta = {
  status: number
  location: string | undefined
  setCookie: string | undefined
  body: string
}

test('cinco intentos fallidos bloquean, y el sexto con la clave correcta también falla', async ({
  request,
}) => {
  async function intentar(clave: string): Promise<Respuesta> {
    const respuesta = await request.post('/mi-vehiculo/acceso', {
      form: { codigo: CODIGO, clave },
      maxRedirects: 0,
    })
    const cabeceras = respuesta.headersArray()
    return {
      status: respuesta.status(),
      location: cabeceras.find((c) => c.name.toLowerCase() === 'location')?.value,
      setCookie: cabeceras.find((c) => c.name.toLowerCase() === 'set-cookie')?.value,
      body: await respuesta.text(),
    }
  }

  // Primer intento fallido: referencia de "clave incorrecta, acceso todavía
  // sano" contra la que se comparan los siguientes.
  const referencia = await intentar(CLAVE_INCORRECTA)
  expect(referencia.setCookie, 'intento 1').toBeUndefined()

  // Intentos 2 a 4: todavía no alcanzan el umbral (failed_attempts pasa de 1
  // a 4). Tienen que verse exactamente igual que el primero.
  for (let intento = 2; intento <= 4; intento++) {
    const resultado = await intentar(CLAVE_INCORRECTA)
    expect(resultado, `intento ${intento}`).toEqual(referencia)
  }

  // Quinto intento: el que hace que failed_attempts llegue a 5 y fija
  // locked_until. Se ve igual que los cuatro anteriores — ver el comentario
  // de arriba sobre por qué la propia función no puede revelarlo todavía.
  const quinto = await intentar(CLAVE_INCORRECTA)
  expect(quinto, 'intento 5 (activa el bloqueo)').toEqual(referencia)

  // La afirmación que importa: con el acceso ya bloqueado, ni siquiera la
  // clave CORRECTA entra.
  const sexto = await intentar(CLAVE)
  expect(sexto.setCookie, 'intento 6, clave correcta, acceso bloqueado').toBeUndefined()
  expect(sexto, 'intento 6 (clave correcta) vs. referencia de clave incorrecta').toEqual(referencia)
})
