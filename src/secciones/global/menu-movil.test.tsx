import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { describe, expect, it, vi } from 'vitest'
import { MenuMovil } from './menu-movil'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

function abrirMenu() {
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
}

describe('MenuMovil', () => {
  it('el botón "Abrir menú" abre el drawer con los enlaces', () => {
    vi.mocked(usePathname).mockReturnValue('/vehiculos')
    render(<MenuMovil />)

    expect(screen.queryByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
    abrirMenu()
    expect(screen.getByRole('dialog', { name: 'Menú' })).toHaveAttribute('open')
    expect(screen.getByRole('link', { name: 'Vehículos' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: 'Subasta EE. UU.' })).toHaveAttribute(
      'href',
      '/vehiculos?origen=usa',
    )
    expect(screen.getByRole('link', { name: 'Cómo funciona' })).toHaveAttribute(
      'href',
      '/como-funciona',
    )
  })

  it('«Cerrar» cierra el drawer', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<MenuMovil />)
    abrirMenu()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
  })

  it('cerrar con Escape (evento nativo "close") desmonta el contenido', async () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<MenuMovil />)
    abrirMenu()

    screen.getByRole('dialog', { name: 'Menú' }).dispatchEvent(new Event('close'))
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Vehículos' })).not.toBeInTheDocument(),
    )
  })

  it('tocar el fondo cierra el drawer', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<MenuMovil />)
    abrirMenu()

    fireEvent.click(screen.getByRole('dialog', { name: 'Menú' }))
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
  })

  it('navegar por un enlace cierra el drawer', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<MenuMovil />)
    abrirMenu()

    fireEvent.click(screen.getByRole('link', { name: 'Vehículos' }))
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
  })
})
