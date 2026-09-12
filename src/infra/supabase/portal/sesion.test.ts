import { describe, expect, it } from 'vitest'
import type { SesionPortal } from '@/entities/portal/tipos'
import { VIDA_SESION_SEGUNDOS, firmarSesion, verificarSesion } from './sesion'

const SECRETO = 'un-secreto-de-prueba-de-64-caracteres-que-no-esta-en-ningun-lado'
const AHORA = new Date('2026-09-12T10:00:00Z')

const SESION: SesionPortal = {
  leadId: 'c0000000-0000-0000-0000-000000000001',
  nombre: 'María Elena Mamani',
  debeCambiarClave: true,
}

describe('firmarSesion / verificarSesion', () => {
  it('la ida y vuelta devuelve la misma sesión', () => {
    const token = firmarSesion(SESION, SECRETO, AHORA)
    expect(verificarSesion(token, SECRETO, AHORA)).toEqual(SESION)
  })

  it('una firma alterada no verifica', () => {
    const token = firmarSesion(SESION, SECRETO, AHORA)
    const [carga, firma] = token.split('.')
    const alterada = `${firma?.slice(0, -1) ?? ''}${firma?.endsWith('A') ? 'B' : 'A'}`
    expect(verificarSesion(`${carga}.${alterada}`, SECRETO, AHORA)).toBeNull()
  })

  it('cambiar el lead_id de la carga invalida la cookie', () => {
    const token = firmarSesion(SESION, SECRETO, AHORA)
    const firma = token.slice(token.indexOf('.'))
    const ajena = Buffer.from(
      JSON.stringify({
        lid: 'c0000000-0000-0000-0000-000000000099',
        n: 'Otra',
        c: false,
        exp: 9e9,
      }),
    ).toString('base64url')
    expect(verificarSesion(`${ajena}${firma}`, SECRETO, AHORA)).toBeNull()
  })

  it('un secreto distinto no verifica', () => {
    const token = firmarSesion(SESION, SECRETO, AHORA)
    expect(verificarSesion(token, `${SECRETO}-otro`, AHORA)).toBeNull()
  })

  it('una cookie vencida no verifica', () => {
    const token = firmarSesion(SESION, SECRETO, AHORA)
    const justoAntes = new Date(AHORA.getTime() + VIDA_SESION_SEGUNDOS * 1000 - 1000)
    const justoDespues = new Date(AHORA.getTime() + VIDA_SESION_SEGUNDOS * 1000 + 1000)
    expect(verificarSesion(token, SECRETO, justoAntes)).toEqual(SESION)
    expect(verificarSesion(token, SECRETO, justoDespues)).toBeNull()
  })

  it('basura, cookie vacía y cookie sin punto no verifican', () => {
    for (const token of ['', '.', 'sinpunto', 'a.b', '.solofirma']) {
      expect(verificarSesion(token, SECRETO, AHORA)).toBeNull()
    }
  })
})
