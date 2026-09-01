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

  it('acepta un vehiculoId sin versión ni variante RFC 4122, porque Postgres también lo acepta', () => {
    const resultado = ContextoServidor.safeParse({
      ...contextoBase(),
      vehiculoId: 'd0000000-0000-0000-0000-000000000070',
    })
    expect(resultado.success).toBe(true)
  })
})
