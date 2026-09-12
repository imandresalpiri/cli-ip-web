import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Galeria } from './galeria'

const IMAGENES = ['/a.jpg', '/b.jpg', '/c.jpg']

function renderGaleria() {
  return render(
    <Galeria
      imagenes={IMAGENES}
      titulo="Vehículo de prueba"
      lote="123"
      origen="usa"
      finSubastaUtc={null}
    />,
  )
}

describe('Galeria', () => {
  it('marca la primera miniatura como activa al montar', () => {
    renderGaleria()
    expect(screen.getByLabelText('Foto 1 de 3')).toHaveAttribute('aria-current', 'true')
  })

  it('la flecha derecha mueve el foco y la selección a la siguiente miniatura', () => {
    renderGaleria()
    const primera = screen.getByLabelText('Foto 1 de 3')
    primera.focus()
    fireEvent.keyDown(primera, { key: 'ArrowRight' })
    expect(screen.getByLabelText('Foto 2 de 3')).toHaveAttribute('aria-current', 'true')
    expect(screen.getByLabelText('Foto 2 de 3')).toHaveFocus()
  })

  it('la flecha izquierda no retrocede antes de la primera miniatura', () => {
    renderGaleria()
    const primera = screen.getByLabelText('Foto 1 de 3')
    primera.focus()
    fireEvent.keyDown(primera, { key: 'ArrowLeft' })
    expect(screen.getByLabelText('Foto 1 de 3')).toHaveAttribute('aria-current', 'true')
  })

  it('clic en una miniatura cambia la selección', () => {
    renderGaleria()
    fireEvent.click(screen.getByLabelText('Foto 3 de 3'))
    expect(screen.getByLabelText('Foto 3 de 3')).toHaveAttribute('aria-current', 'true')
  })

  it('no muestra la tira de miniaturas con una sola imagen', () => {
    render(
      <Galeria imagenes={['/a.jpg']} titulo="t" lote={null} origen="china" finSubastaUtc={null} />,
    )
    expect(screen.queryByLabelText(/Foto 1 de/)).not.toBeInTheDocument()
  })
})
