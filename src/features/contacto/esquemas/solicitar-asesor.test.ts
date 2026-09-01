import { describe, expect, it } from 'vitest'
import { ContextoServidor } from './solicitar-asesor'

function contextoBase() {
  return { fuente: 'boton_general', rutaOrigen: '/' }
}

describe('ContextoServidor de solicitar-asesor', () => {
  it('acepta una fuente válida', () => {
    expect(ContextoServidor.safeParse(contextoBase()).success).toBe(true)
  })

  it('rechaza una fuente fuera de la lista', () => {
    const resultado = ContextoServidor.safeParse({ ...contextoBase(), fuente: 'campana_google' })
    expect(resultado.success).toBe(false)
  })

  it('rechaza un origen de vehículo fuera de la lista', () => {
    const resultado = ContextoServidor.safeParse({ ...contextoBase(), origen: 'bolivia' })
    expect(resultado.success).toBe(false)
  })
})
