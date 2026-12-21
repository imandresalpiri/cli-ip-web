import { describe, expect, it, vi } from 'vitest'
import type { Asesor } from '@/entities/asesor/tipos'
import { resolverAsesorDeFicha } from './resolver-asesor-de-ficha'

const TOMAS = { handle: 'tomas-guzman', nombre: 'Tomás Guzmán' } as Asesor

function repositorio() {
  return {
    porHandle: vi.fn((handle: string) => Promise.resolve(handle === TOMAS.handle ? TOMAS : null)),
  }
}

describe('resolverAsesorDeFicha', () => {
  it('devuelve el asesor publicado del parámetro, también en mayúsculas', async () => {
    await expect(resolverAsesorDeFicha('tomas-guzman', repositorio())).resolves.toBe(TOMAS)
    await expect(resolverAsesorDeFicha('TOMAS-Guzman', repositorio())).resolves.toBe(TOMAS)
  })

  it('ignora un handle que el repositorio no publica', async () => {
    await expect(resolverAsesorDeFicha('este-no-existe', repositorio())).resolves.toBeNull()
  })

  it.each([undefined, '', 'a'.repeat(41), ['tomas-guzman', 'tomas-guzman']])(
    'ignora %j sin consultar el backend',
    async (parametro) => {
      const asesores = repositorio()
      await expect(resolverAsesorDeFicha(parametro, asesores)).resolves.toBeNull()
      expect(asesores.porHandle).not.toHaveBeenCalled()
    },
  )
})
