import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ContenidoAccesibilidad } from './contenido-accesibilidad'

const FECHA = '2026-09-10'

describe('ContenidoAccesibilidad', () => {
  it('arma el enlace de WhatsApp con el número real cuando ajustes lo trae', () => {
    render(<ContenidoAccesibilidad whatsapp="59171234567" fechaRevision={FECHA} />)

    const enlace = screen.getByRole('link', { name: 'escribir por WhatsApp' })
    expect(enlace.getAttribute('href')).toContain('https://wa.me/59171234567')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
    expect(enlace).toHaveAttribute('target', '_blank')
  })

  it('avisa que falta cargar el WhatsApp cuando no está cargado, sin inventar un canal', () => {
    render(<ContenidoAccesibilidad whatsapp={null} fechaRevision={FECHA} />)

    expect(screen.getByText(/Falta cargar el WhatsApp de contacto/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'escribir por WhatsApp' })).not.toBeInTheDocument()
  })

  it('dice el plazo de 15 días hábiles para responder, no para resolver', () => {
    render(<ContenidoAccesibilidad whatsapp="59171234567" fechaRevision={FECHA} />)

    expect(screen.getByText(/15 días hábiles para responder el reporte/)).toBeInTheDocument()
  })

  it('no declara conformidad con WCAG', () => {
    render(<ContenidoAccesibilidad whatsapp="59171234567" fechaRevision={FECHA} />)

    expect(screen.getByText(/no declaramos conformidad/i)).toBeInTheDocument()
  })

  it('muestra la fecha de revisión que recibe, no una escrita a mano', () => {
    render(<ContenidoAccesibilidad whatsapp="59171234567" fechaRevision="2026-01-15" />)

    expect(screen.getByText(/15 de enero de 2026/)).toBeInTheDocument()
  })
})
