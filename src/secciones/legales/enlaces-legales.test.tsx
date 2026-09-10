import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EnlacesLegales } from './enlaces-legales'

describe('EnlacesLegales', () => {
  it('desde cookies, enlaza a privacidad', () => {
    render(<EnlacesLegales actual="cookies" />)

    const enlace = screen.getByRole('link', { name: 'Política de privacidad' })
    expect(enlace).toHaveAttribute('href', '/legales/privacidad')
    expect(screen.queryByRole('link', { name: 'Política de cookies' })).not.toBeInTheDocument()
  })

  it('desde privacidad, enlaza de vuelta a cookies', () => {
    render(<EnlacesLegales actual="privacidad" />)

    const enlace = screen.getByRole('link', { name: 'Política de cookies' })
    expect(enlace).toHaveAttribute('href', '/legales/cookies')
    expect(screen.queryByRole('link', { name: 'Política de privacidad' })).not.toBeInTheDocument()
  })
})
