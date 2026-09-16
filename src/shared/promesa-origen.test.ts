import { describe, expect, it } from 'vitest'
import { promesaOrigen } from './promesa-origen'

describe('promesaOrigen', () => {
  it('usa no tiene promesa fija: sus datos reales hablan por sí solos', () => {
    expect(promesaOrigen('usa')).toBeNull()
  })

  it('china promete "0 km a pedido, directo de fábrica", sin plazo ni garantía', () => {
    const promesa = promesaOrigen('china')
    expect(promesa).toBe('Unidad 0 km a pedido, directo de fábrica')
    expect(promesa).not.toMatch(/día|garantía|revisión|punto/i)
  })

  it('oficina queda en null hasta que se confirme el contenido de la revisión', () => {
    expect(promesaOrigen('oficina')).toBeNull()
  })

  it('ningún copy lleva signos de exclamación', () => {
    for (const origen of ['usa', 'china', 'oficina'] as const) {
      const promesa = promesaOrigen(origen)
      if (promesa != null) expect(promesa).not.toMatch(/!/)
    }
  })
})
