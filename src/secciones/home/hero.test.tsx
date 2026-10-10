import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Hero } from './hero'

function renderHero(conteo: { abiertas: number; cierranHoy: number }) {
  return render(
    <Hero
      conteo={conteo}
      totalLotes={26}
      botonContacto={<button type="button">Contactar asesor disponible</button>}
      figura={<figure data-testid="plano" />}
    />,
  )
}

describe('Hero', () => {
  it('con subastas abiertas muestra el conteo vivo, con las que cierran hoy', () => {
    renderHero({ abiertas: 5, cierranHoy: 2 })
    expect(screen.getByText('5 subastas abiertas · 2 cierran hoy')).toBeInTheDocument()
  })

  it('en singular dice «1 subasta abierta · 1 cierra hoy»', () => {
    renderHero({ abiertas: 1, cierranHoy: 1 })
    expect(screen.getByText('1 subasta abierta · 1 cierra hoy')).toBeInTheDocument()
  })

  it('sin cierres hoy no dice «0 cierran hoy»', () => {
    renderHero({ abiertas: 4, cierranHoy: 0 })
    expect(screen.getByText('4 subastas abiertas')).toBeInTheDocument()
    expect(screen.queryByText(/cierran? hoy/u)).not.toBeInTheDocument()
  })

  it('sin subastas abiertas no muestra conteo, y el resto del hero sigue igual', () => {
    const { container } = renderHero({ abiertas: 0, cierranHoy: 0 })
    expect(screen.queryByText(/subastas? abiertas?/u)).not.toBeInTheDocument()
    expect(container.querySelector('[class*="animate-"]')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'El daño, el título y el precio, antes de que pujes.',
    )
    expect(screen.getByText('Subasta EE. UU. · China · Oficina')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver los 26 lotes' })).toHaveAttribute(
      'href',
      '/vehiculos',
    )
    expect(screen.getByTestId('plano')).toBeInTheDocument()
  })

  it('no tiene signos de exclamación', () => {
    const { container } = renderHero({ abiertas: 3, cierranHoy: 1 })
    expect(container.textContent).not.toMatch(/[!¡]/u)
  })

  it('el texto chico va sobre bloque sólido, nunca directo sobre la retícula', () => {
    const { container } = renderHero({ abiertas: 3, cierranHoy: 1 })
    expect(screen.getByText('3 subastas abiertas · 1 cierra hoy')).toHaveClass('remate-bloque')
    expect(screen.getByText('Subasta EE. UU. · China · Oficina')).toHaveClass('remate-bloque')
    expect(screen.getByText(/Cada lote se publica/u)).toHaveClass('remate-bloque')
    expect(container.querySelector('section')).toHaveClass('remate-reticula')
  })

  it('bajo 600 px la bajada queda en su primera frase y la segunda sigue en el HTML', () => {
    renderHero({ abiertas: 3, cierranHoy: 1 })
    const bajada = screen.getByText(/Cada lote se publica/u)
    expect(bajada.textContent).toMatch(
      /^Cada lote se publica con lo que importa marcado sobre el vehículo\./u,
    )
    const segunda = screen.getByText(/Lo que en otro lado se averigua/u)
    expect(bajada).toContainElement(segunda)
    expect(segunda).toHaveClass('max-[599px]:hidden')
  })
})
