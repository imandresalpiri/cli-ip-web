import { beforeEach, describe, expect, it, vi } from 'vitest'
import expedienteCompleto from '../../../../e2e/fixtures/portal/expediente-completo.json'

const rpc = vi.fn()
vi.mock('./cliente', () => ({ clientePortal: () => ({ rpc }) }))

const { portalRepositorio } = await import('./repositorio')

describe('portalRepositorio.obtenerExpediente', () => {
  beforeEach(() => {
    rpc.mockReset()
  })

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
