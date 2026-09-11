import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EnlacesLegales } from './enlaces-legales'

describe('EnlacesLegales', () => {
  it('desde cookies, enlaza a privacidad y accesibilidad', () => {
    render(<EnlacesLegales actual="cookies" />)

    expect(screen.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute(
      'href',
      '/legales/privacidad',
    )
    expect(screen.getByRole('link', { name: 'Accesibilidad' })).toHaveAttribute(
      'href',
      '/legales/accesibilidad',
    )
    expect(screen.queryByRole('link', { name: 'Política de cookies' })).not.toBeInTheDocument()
  })

  it('desde privacidad, enlaza de vuelta a cookies y a accesibilidad', () => {
    render(<EnlacesLegales actual="privacidad" />)

    expect(screen.getByRole('link', { name: 'Política de cookies' })).toHaveAttribute(
      'href',
      '/legales/cookies',
    )
    expect(screen.getByRole('link', { name: 'Accesibilidad' })).toHaveAttribute(
      'href',
      '/legales/accesibilidad',
    )
    expect(screen.queryByRole('link', { name: 'Política de privacidad' })).not.toBeInTheDocument()
  })

  it('desde accesibilidad, enlaza de vuelta a cookies y privacidad', () => {
    render(<EnlacesLegales actual="accesibilidad" />)

    expect(screen.getByRole('link', { name: 'Política de cookies' })).toHaveAttribute(
      'href',
      '/legales/cookies',
    )
    expect(screen.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute(
      'href',
      '/legales/privacidad',
    )
    expect(screen.queryByRole('link', { name: 'Accesibilidad' })).not.toBeInTheDocument()
  })
})
