import { describe, expect, it } from 'vitest'
import { ContextoServidor } from './registrar-evento'

function contextoBase() {
  return { tipo: 'page_view', rutaOrigen: '/' }
}

describe('ContextoServidor de registrar-evento', () => {
  it('acepta un tipo de evento válido', () => {
    expect(ContextoServidor.safeParse(contextoBase()).success).toBe(true)
  })

  it('rechaza un tipo de evento fuera de la lista', () => {
    const resultado = ContextoServidor.safeParse({ ...contextoBase(), tipo: 'click_boton' })
    expect(resultado.success).toBe(false)
  })
})
