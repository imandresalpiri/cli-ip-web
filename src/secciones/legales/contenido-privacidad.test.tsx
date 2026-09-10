import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Ajustes } from '@/entities/ajustes/tipos'
import { ContenidoPrivacidad } from './contenido-privacidad'

function ajustesBase(sobreescribir: Partial<Ajustes> = {}): Ajustes {
  return {
    nombre: 'El Importador de vehículos',
    lema: null,
    whatsapp: '59171234567',
    direccion: 'Av. Siempre Viva 123',
    ciudad: 'Santa Cruz de la Sierra',
    horario: null,
    facebook: null,
    tiktok: null,
    mostrarBob: false,
    razonSocial: 'El Importador de Vehículos S.R.L.',
    nit: '1234567890',
    ...sobreescribir,
  }
}

describe('ContenidoPrivacidad', () => {
  it('arma el enlace de WhatsApp con el número real cuando ajustes lo trae', () => {
    render(<ContenidoPrivacidad ajustes={ajustesBase()} />)

    const enlace = screen.getByRole('link', { name: 'escribir por WhatsApp' })
    expect(enlace.getAttribute('href')).toContain('https://wa.me/59171234567')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
    expect(enlace).toHaveAttribute('target', '_blank')
  })

  it('avisa que falta cargar el WhatsApp cuando ajustes no lo trae, sin inventar un canal', () => {
    render(<ContenidoPrivacidad ajustes={ajustesBase({ whatsapp: null })} />)

    expect(screen.getByText(/Falta cargar el WhatsApp de contacto/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'escribir por WhatsApp' })).not.toBeInTheDocument()
  })

  it('muestra el domicilio cuando dirección y ciudad existen', () => {
    render(<ContenidoPrivacidad ajustes={ajustesBase()} />)

    expect(screen.getByText(/Av\. Siempre Viva 123, Santa Cruz de la Sierra/)).toBeInTheDocument()
  })

  it('omite el domicilio en silencio cuando faltan los dos', () => {
    render(<ContenidoPrivacidad ajustes={ajustesBase({ direccion: null, ciudad: null })} />)

    expect(screen.queryByText(/El domicilio es/)).not.toBeInTheDocument()
  })

  it('no duplica la ciudad cuando ya viene incluida dentro de la dirección', () => {
    render(
      <ContenidoPrivacidad
        ajustes={ajustesBase({
          direccion: 'Av. Banzer 3er anillo #450, Santa Cruz de la Sierra',
          ciudad: 'Santa Cruz de la Sierra',
        })}
      />,
    )

    expect(
      screen.getByText(/El domicilio es Av\. Banzer 3er anillo #450, Santa Cruz de la Sierra\./),
    ).toBeInTheDocument()
  })

  it('funciona sin ajustes cargados, sin imprimir null en ninguna parte', () => {
    render(<ContenidoPrivacidad ajustes={null} />)

    expect(screen.queryByText('null')).not.toBeInTheDocument()
    expect(screen.getByText(/Falta cargar el WhatsApp de contacto/)).toBeInTheDocument()
  })

  it('enlaza la política de cookies', () => {
    render(<ContenidoPrivacidad ajustes={ajustesBase()} />)

    const enlace = screen.getByRole('link', { name: 'política de cookies' })
    expect(enlace).toHaveAttribute('href', '/legales/cookies')
  })
})
