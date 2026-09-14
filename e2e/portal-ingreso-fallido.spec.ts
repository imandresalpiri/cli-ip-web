import { expect, test } from '@playwright/test'
import { iniciarSesionPortal } from './portal-helpers'

// Test obligatorio 2 de .claude/rules/portal.md: código inexistente, acceso
// revocado, clave incorrecta y acceso bloqueado dan la MISMA respuesta y
// tardan lo mismo. El cuarto caso es el sutil que la regla nombra:
// web.portal_login() lanza errcode 42501 antes de comparar la clave, así que
// si esa rama saliera distinta, probar seis veces cada código revelaría
// cuáles existen: los que se bloquean.
//
// IPV-BLQD2 es un sexto acceso sembrado ya bloqueado (ip/supabase/seed/
// 08_web_publica.sql, ip/docs/DECISIONES.md 2026-09-14) para poder probar
// esta rama sin gastar 5 intentos reales contra uno de los otros cinco
// códigos — eso los habría dejado bloqueados 15 minutos a ELLOS.

const PISO_INGRESO_MS = 700

type Caso = { nombre: string; codigo: string; clave: string }

const CASOS: Caso[] = [
  { nombre: 'código inexistente', codigo: 'IPV-9Z9Z9', clave: 'lo-que-sea' },
  { nombre: 'acceso revocado', codigo: 'IPV-REVK2', clave: 'lo-que-sea' },
  // IPV-2V3MQ, no IPV-PRUEB: así este archivo no le gasta intentos a la
  // cuenta que portal-ingreso.spec.ts usa para ver contenido.
  { nombre: 'clave incorrecta', codigo: 'IPV-2V3MQ', clave: 'esta-clave-esta-mal' },
  { nombre: 'acceso bloqueado', codigo: 'IPV-BLQD2', clave: 'lo-que-sea' },
]

type Resultado = {
  nombre: string
  ms: number
  status: number
  location: string | undefined
  setCookie: string | undefined
  body: string
}

test('código inexistente, revocado, clave incorrecta y bloqueado dan la misma respuesta', async ({
  request,
}) => {
  const resultados: Resultado[] = []

  for (const caso of CASOS) {
    const inicio = Date.now()
    const respuesta = await request.post('/mi-vehiculo/acceso', {
      form: { codigo: caso.codigo, clave: caso.clave },
      maxRedirects: 0,
    })
    const ms = Date.now() - inicio
    const cabeceras = respuesta.headersArray()

    resultados.push({
      nombre: caso.nombre,
      ms,
      status: respuesta.status(),
      location: cabeceras.find((c) => c.name.toLowerCase() === 'location')?.value,
      setCookie: cabeceras.find((c) => c.name.toLowerCase() === 'set-cookie')?.value,
      body: await respuesta.text(),
    })
  }

  // La rama de clave incorrecta gastó un intento sobre IPV-2V3MQ. Loguearse
  // una vez con la clave correcta lo resetea a 0, para que correr esta suite
  // muchas veces (localmente o con reintentos en CI) no vaya acumulando
  // intentos fallidos hasta bloquear también este código.
  await iniciarSesionPortal(request, 'IPV-2V3MQ', 'pppppppp')

  const primero = resultados[0]!
  for (const resultado of resultados) {
    expect(resultado.status, resultado.nombre).toBe(primero.status)
    expect(resultado.location, resultado.nombre).toBe(primero.location)
    expect(resultado.body, resultado.nombre).toBe(primero.body)
    expect(resultado.setCookie, resultado.nombre).toBeUndefined()
  }

  // Piso de tiempo: shared/piso-de-tiempo.ts garantiza un mínimo de 700 ms
  // para los cuatro caminos, incluido el que ni sale a la red.
  for (const resultado of resultados) {
    expect(resultado.ms, resultado.nombre).toBeGreaterThanOrEqual(PISO_INGRESO_MS)
  }

  // La dispersión entre los cuatro tiene que ser angosta, pero el margen de
  // acá es ancho A PROPÓSITO. Esto corre junto con otros specs y proyectos
  // (fullyParallel, escritorio + móvil, reintentos en CI), y una franja
  // apretada de milisegundos se pone intermitente en cuanto la máquina tiene
  // carga. Una aserción así de frágil es peor que ninguna: alguien la termina
  // marcando `skip`, y se pierde la barandilla justo en la propiedad más
  // delicada del portal. Lo que importa es que los cuatro caminos compartan
  // el mismo piso, no que tarden lo mismo al milisegundo.
  const tiempos = resultados.map((r) => r.ms)
  const dispersion = Math.max(...tiempos) - Math.min(...tiempos)
  expect(dispersion).toBeLessThan(500)
})
