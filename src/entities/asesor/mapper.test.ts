import { describe, expect, it } from 'vitest'
import { mapearFilaAsesor, type FilaAsesor } from './mapper'

function filaBase(): FilaAsesor {
  return {
    id: 'id-1',
    handle: 'ana',
    nombre: 'Ana Pérez',
    whatsapp: '59171234567',
    avatar: null,
    cargo: null,
    bio: null,
    especialidades: null,
    desde: null,
    facebook: null,
    tiktok: null,
    orden: null,
  }
}

describe('mapearFilaAsesor', () => {
  it('mapea una fila completa', () => {
    const asesor = mapearFilaAsesor({
      ...filaBase(),
      avatar: 'https://x.supabase.co/avatar.png',
      cargo: 'Asesor de importación',
      bio: 'Diez años importando desde EE. UU.',
      especialidades: ['Pickups', 'SUV'],
      desde: '2019-03-01',
      facebook: 'ana.perez',
      tiktok: 'ana.perez',
    })
    expect(asesor).toEqual({
      id: 'id-1',
      handle: 'ana',
      nombre: 'Ana Pérez',
      whatsapp: '59171234567',
      avatar: 'https://x.supabase.co/avatar.png',
      cargo: 'Asesor de importación',
      bio: 'Diez años importando desde EE. UU.',
      especialidades: ['Pickups', 'SUV'],
      desde: '2019-03-01',
      facebook: 'ana.perez',
      tiktok: 'ana.perez',
    })
  })

  it('deja los opcionales ausentes en null, sin inventar un default', () => {
    const asesor = mapearFilaAsesor(filaBase())
    expect(asesor.avatar).toBeNull()
    expect(asesor.cargo).toBeNull()
    expect(asesor.bio).toBeNull()
    expect(asesor.especialidades).toBeNull()
    expect(asesor.desde).toBeNull()
    expect(asesor.facebook).toBeNull()
    expect(asesor.tiktok).toBeNull()
  })

  it('lanza si whatsapp llega null', () => {
    expect(() => mapearFilaAsesor({ ...filaBase(), whatsapp: null })).toThrow()
  })

  it('lanza si nombre llega null', () => {
    expect(() => mapearFilaAsesor({ ...filaBase(), nombre: null })).toThrow()
  })
})
