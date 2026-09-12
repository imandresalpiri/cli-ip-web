import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ETAPAS_PROCESO } from '@/shared/etapas-proceso'
import { ContenidoComoFunciona } from './contenido-como-funciona'

describe('ContenidoComoFunciona', () => {
  it('expande las cuatro etapas de la fuente única, en su mismo orden y con su mismo texto', () => {
    render(<ContenidoComoFunciona />)

    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titulos).toEqual(ETAPAS_PROCESO.map((etapa) => etapa.titulo))

    for (const etapa of ETAPAS_PROCESO) {
      expect(screen.getByText(etapa.numero)).toBeInTheDocument()
      expect(screen.getByText(etapa.texto)).toBeInTheDocument()
    }
  })

  it('enlaza al catálogo, al perfil de asesores y a la política de privacidad', () => {
    render(<ContenidoComoFunciona />)

    expect(screen.getByRole('link', { name: 'Mirá el catálogo completo' })).toHaveAttribute(
      'href',
      '/vehiculos',
    )
    expect(screen.getByRole('link', { name: 'perfil de un asesor' })).toHaveAttribute(
      'href',
      '/asesores',
    )
    expect(screen.getByRole('link', { name: 'política de privacidad' })).toHaveAttribute(
      'href',
      '/legales/privacidad',
    )
  })

  it('no promete un acceso de cliente propio: la etapa 04 describe al asesor avisando por WhatsApp', () => {
    render(<ContenidoComoFunciona />)

    expect(screen.getByText(/te va contando en qué etapa está tu vehículo/)).toBeInTheDocument()
  })

  it('suma un dato en píldora por etapa, sin anticipo, garantía ni política de devolución', () => {
    render(<ContenidoComoFunciona />)

    expect(
      screen.getByText('Daño, título y precio publicados antes de que preguntes.'),
    ).toBeInTheDocument()
    expect(screen.getByText('El mismo asesor, con su nombre y su WhatsApp.')).toBeInTheDocument()
    expect(
      screen.getByText('Entre 45 y 70 días desde el remate hasta tu garaje.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('El mismo asesor avisa; no hace falta llamar a preguntar.'),
    ).toBeInTheDocument()

    for (const palabra of ['anticipo', 'garantía', 'devolución', 'desistir']) {
      expect(screen.queryByText(new RegExp(palabra, 'i'))).not.toBeInTheDocument()
    }
  })
})
