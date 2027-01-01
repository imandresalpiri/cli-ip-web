import { describe, expect, it } from 'vitest'
import robots, { ROBOTS_DE_IA } from './robots'

function regla(agente: string) {
  const reglas = [robots().rules].flat()
  const propia = reglas.find((r) => [r.userAgent].flat().includes(agente))
  return propia ?? reglas.find((r) => r.userAgent === '*')
}

/** Como lo lee un robot: prefijo de ruta y consulta, con `*` de comodín. */
function cerrada(agente: string, ruta: string) {
  return [regla(agente)?.disallow ?? []].flat().some((patron) => {
    const expresion = patron.replace(/[.?+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')
    return new RegExp(`^${expresion}`).test(ruta)
  })
}

const BUSCADORES = ['Googlebot', 'Bingbot', 'Applebot', 'facebookexternalhit']

describe('robots.txt', () => {
  it.each(['GPTBot', 'ClaudeBot', 'PerplexityBot', 'CCBot'])(
    '%s no entra a ninguna página',
    (agente) => {
      for (const ruta of ['/', '/vehiculos', '/vehiculos/usa/un-lote', '/asesores']) {
        expect(cerrada(agente, ruta)).toBe(true)
      }
    },
  )

  it.each(BUSCADORES)('%s no está en la lista de IA', (agente) => {
    expect(ROBOTS_DE_IA).not.toContain(agente)
  })

  it.each([
    '/mi-vehiculo',
    '/mi-vehiculo/ingresar',
    '/comparar',
    '/comparar?comparar=usa%3Aun-lote',
    '/vehiculos?orden=anio',
    '/vehiculos?un_parametro_nuevo=1',
    '/a/ana?vista=tabla',
  ])('a todos les cierra %s', (ruta) => {
    expect(cerrada('Googlebot', ruta)).toBe(true)
  })

  it.each([
    '/',
    '/vehiculos',
    '/vehiculos/usa/un-lote',
    '/vehiculos/usa/un-lote?asesor=ana',
    '/asesores',
    '/a/ana',
  ])('a los buscadores les deja %s', (ruta) => {
    for (const agente of BUSCADORES) expect(cerrada(agente, ruta)).toBe(false)
  })
})
