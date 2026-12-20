import { beforeEach, describe, expect, it, vi } from 'vitest'
import expedienteCompleto from '../../../../e2e/fixtures/portal/expediente-completo.json'

const rpc = vi.fn()
let clientePortalMock = vi.fn(() => ({ schema: () => ({ rpc }) }))
vi.mock('./cliente', () => ({ clientePortal: () => clientePortalMock() }))

const { portalRepositorio } = await import('./repositorio')

let spyConsoleError: ReturnType<typeof vi.spyOn> | null = null

beforeEach(() => {
  rpc.mockReset()
  clientePortalMock = vi.fn(() => ({ schema: () => ({ rpc }) }))
  // Spía nueva en cada test: reusar la misma acumularía las llamadas de los
  // tests anteriores y los `not.toHaveBeenCalled()` darían falsos negativos.
  spyConsoleError?.mockRestore()
  spyConsoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

describe('portalRepositorio.ingresar', () => {
  it('cero filas (código inexistente, revocado o clave incorrecta) no loguea nada', async () => {
    rpc.mockResolvedValue({ data: [], error: null })

    const resultado = await portalRepositorio.ingresar('IPV-ABCDE', 'la-que-sea')

    expect(resultado).toEqual({ ok: false })
    expect(console.error).not.toHaveBeenCalled()
  })

  it('el acceso bloqueado (errcode 42501) no loguea nada: es autorización, no un fallo', async () => {
    rpc.mockResolvedValue({
      data: null,
      error: { code: '42501', message: 'Acceso bloqueado temporalmente.' },
    })

    const resultado = await portalRepositorio.ingresar('IPV-ABCDE', 'la-que-sea')

    expect(resultado).toEqual({ ok: false })
    expect(console.error).not.toHaveBeenCalled()
  })

  it('un error del RPC que no sea 42501 es un fallo de infraestructura: sí loguea', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'conexión perdida' } })

    const resultado = await portalRepositorio.ingresar('IPV-ABCDE', 'la-que-sea')

    expect(resultado).toEqual({ ok: false })
    expect(console.error).toHaveBeenCalled()
  })

  it('la variable de entorno faltante hace que clientePortal() lance, y eso también loguea', async () => {
    clientePortalMock = vi.fn(() => {
      throw new Error(
        'Falta la URL de Supabase o la clave de servicio del acceso de cliente. ' +
          'Las dos se configuran solo para el portal; ver `.env.example`.',
      )
    })

    const resultado = await portalRepositorio.ingresar('IPV-ABCDE', 'la-que-sea')

    expect(resultado).toEqual({ ok: false })
    expect(console.error).toHaveBeenCalled()
    expect(rpc).not.toHaveBeenCalled()
  })

  it('con clave correcta devuelve la sesión sin loguear nada', async () => {
    rpc.mockResolvedValue({
      data: [
        {
          lead_id: 'c0000000-0000-0000-0000-000000000001',
          nombre: 'María',
          debe_cambiar_clave: false,
        },
      ],
      error: null,
    })

    const resultado = await portalRepositorio.ingresar('IPV-PRUEB', 'clave-de-prueba-1234')

    expect(resultado).toEqual({
      ok: true,
      sesion: {
        leadId: 'c0000000-0000-0000-0000-000000000001',
        nombre: 'María',
        debeCambiarClave: false,
      },
    })
    expect(console.error).not.toHaveBeenCalled()
  })
})

describe('portalRepositorio.cambiarClave', () => {
  it('clave actual incorrecta (data !== true) no loguea nada: es autorización, no un fallo', async () => {
    rpc.mockResolvedValue({ data: false, error: null })

    const resultado = await portalRepositorio.cambiarClave(
      'c0000000-0000-0000-0000-000000000001',
      'mal',
      'nueva-clave-larga',
    )

    expect(resultado).toEqual({ ok: false, motivo: 'clave_actual_incorrecta' })
    expect(console.error).not.toHaveBeenCalled()
  })

  it('un error del RPC es un fallo de infraestructura: sí loguea', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'conexión perdida' } })

    const resultado = await portalRepositorio.cambiarClave(
      'c0000000-0000-0000-0000-000000000001',
      'actual',
      'nueva-clave-larga',
    )

    expect(resultado).toEqual({ ok: false, motivo: 'clave_actual_incorrecta' })
    expect(console.error).toHaveBeenCalled()
  })
})

describe('portalRepositorio.obtenerExpediente', () => {
  it('llama portal_snapshot con el leadId y devuelve el expediente mapeado', async () => {
    rpc.mockResolvedValueOnce({ data: expedienteCompleto, error: null })

    const expediente = await portalRepositorio.obtenerExpediente(
      'c0000000-0000-0000-0000-000000000001',
    )

    expect(rpc).toHaveBeenCalledWith('portal_snapshot', {
      p_lead_id: 'c0000000-0000-0000-0000-000000000001',
    })
    expect(expediente.cliente.nombre).toBe('María Elena Mamani')
    expect(expediente.vehiculos).toHaveLength(2)
  })

  it('lanza, sin disimular, si el RPC devuelve un error', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'conexión perdida' } })

    await expect(
      portalRepositorio.obtenerExpediente('c0000000-0000-0000-0000-000000000001'),
    ).rejects.toThrow()
  })
})
