import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CuentaRegresivaSubasta } from './cuenta-regresiva-subasta'

describe('CuentaRegresivaSubasta', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('no renderiza nada cuando finSubastaUtc ya pasó', () => {
    const { container } = render(
      <CuentaRegresivaSubasta finSubastaUtc="2020-01-01T00:00:00.000Z" />,
    )
    act(() => {
      vi.runOnlyPendingTimers()
    })
    expect(container).toBeEmptyDOMElement()
  })

  it('renderiza el arco y el tiempo restante cuando finSubastaUtc es futuro', () => {
    const enUnDia = new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString()
    render(<CuentaRegresivaSubasta finSubastaUtc={enUnDia} />)
    act(() => {
      vi.runOnlyPendingTimers()
    })
    expect(screen.getByText(/para el cierre/)).toBeInTheDocument()
  })
})
