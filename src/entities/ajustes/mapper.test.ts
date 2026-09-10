import { describe, expect, it } from 'vitest'
import { mapearFilaAjustes, type FilaAjustes } from './mapper'

function filaBase(): FilaAjustes {
  return {
    nombre: 'El Importador de vehículos',
    lema: null,
    whatsapp: null,
    direccion: null,
    ciudad: null,
    horario: null,
    facebook: null,
    tiktok: null,
    mostrar_bob: false,
    razon_social: null,
    nit: null,
  }
}

describe('mapearFilaAjustes', () => {
  it('mapea una fila completa', () => {
    const ajustes = mapearFilaAjustes({
      ...filaBase(),
      lema: 'Vehículos de subasta puestos en Bolivia',
      whatsapp: '59171234567',
      direccion: 'Av. Siempre Viva 123',
      ciudad: 'Santa Cruz de la Sierra',
      horario: 'Lun. a Vie. 9:00-18:00',
      facebook: 'https://facebook.com/elimportador',
      tiktok: 'https://tiktok.com/@elimportador',
      mostrar_bob: true,
      razon_social: 'El Importador de Vehículos S.R.L.',
      nit: '1234567890',
    })
    expect(ajustes).toEqual({
      nombre: 'El Importador de vehículos',
      lema: 'Vehículos de subasta puestos en Bolivia',
      whatsapp: '59171234567',
      direccion: 'Av. Siempre Viva 123',
      ciudad: 'Santa Cruz de la Sierra',
      horario: 'Lun. a Vie. 9:00-18:00',
      facebook: 'https://facebook.com/elimportador',
      tiktok: 'https://tiktok.com/@elimportador',
      mostrarBob: true,
      razonSocial: 'El Importador de Vehículos S.R.L.',
      nit: '1234567890',
    })
  })

  it('deja los opcionales ausentes en null, sin inventar un default', () => {
    const ajustes = mapearFilaAjustes(filaBase())
    expect(ajustes.lema).toBeNull()
    expect(ajustes.whatsapp).toBeNull()
    expect(ajustes.direccion).toBeNull()
    expect(ajustes.ciudad).toBeNull()
    expect(ajustes.horario).toBeNull()
    expect(ajustes.facebook).toBeNull()
    expect(ajustes.tiktok).toBeNull()
    expect(ajustes.razonSocial).toBeNull()
    expect(ajustes.nit).toBeNull()
  })

  it('sin razón social ni NIT mapea igual, sin lanzar', () => {
    const ajustes = mapearFilaAjustes({ ...filaBase(), razon_social: null, nit: null })
    expect(ajustes.razonSocial).toBeNull()
    expect(ajustes.nit).toBeNull()
  })

  it('lanza si nombre llega null', () => {
    expect(() => mapearFilaAjustes({ ...filaBase(), nombre: null })).toThrow()
  })

  it('lanza si mostrar_bob llega null', () => {
    expect(() => mapearFilaAjustes({ ...filaBase(), mostrar_bob: null })).toThrow()
  })
})
