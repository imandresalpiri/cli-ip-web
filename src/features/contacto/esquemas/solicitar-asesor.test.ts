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

  it('acepta un vehiculoId sin versión ni variante RFC 4122, porque Postgres también lo acepta', () => {
    const resultado = ContextoServidor.safeParse({
      ...contextoBase(),
      vehiculoId: 'd0000000-0000-0000-0000-000000000070',
    })
    expect(resultado.success).toBe(true)
  })

  it('rechaza un vehiculoId que no tiene ni forma de GUID', () => {
    const resultado = ContextoServidor.safeParse({ ...contextoBase(), vehiculoId: 'no-es-un-id' })
    expect(resultado.success).toBe(false)
  })
})
