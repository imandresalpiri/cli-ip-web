import { describe, expect, it, vi } from 'vitest'

const userAgentActual = { valor: '' }

vi.mock('next/headers', () => ({
  headers: () =>
    Promise.resolve({
      get: (nombre: string) => (nombre === 'user-agent' ? userAgentActual.valor : null),
    }),
}))

const { esDispositivoMovil } = await import('./dispositivo')

describe('esDispositivoMovil', () => {
  it('un iPhone da true', async () => {
    userAgentActual.valor =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
    expect(await esDispositivoMovil()).toBe(true)
  })

  it('un Android da true', async () => {
    userAgentActual.valor = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'
    expect(await esDispositivoMovil()).toBe(true)
  })

  it('un navegador de escritorio da false', async () => {
    userAgentActual.valor = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    expect(await esDispositivoMovil()).toBe(false)
  })

  it('sin cabecera user-agent da false', async () => {
    userAgentActual.valor = ''
    expect(await esDispositivoMovil()).toBe(false)
  })
})
