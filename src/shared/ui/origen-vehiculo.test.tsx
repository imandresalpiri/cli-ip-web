import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChipEstadoOrigen } from './origen-vehiculo'

describe('ChipEstadoOrigen', () => {
  it('oficina con ciudad dice «Disponible · ciudad»', () => {
    render(<ChipEstadoOrigen origen="oficina" condicion={null} ubicacion="Santa Cruz" />)
    expect(screen.getByText('Disponible · Santa Cruz')).toBeInTheDocument()
  })

  it('oficina sin ciudad, o con ciudad en blanco, dice solo «Disponible»', () => {
    const { rerender } = render(<ChipEstadoOrigen origen="oficina" condicion={null} />)
    expect(screen.getByText('Disponible')).toBeInTheDocument()

    rerender(<ChipEstadoOrigen origen="oficina" condicion={null} ubicacion="   " />)
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('china nueva dice «0 km» y no lleva ciudad', () => {
    render(<ChipEstadoOrigen origen="china" condicion="new" ubicacion="Santa Cruz" />)
    expect(screen.getByText('0 km')).toBeInTheDocument()
    expect(screen.queryByText(/Santa Cruz/)).not.toBeInTheDocument()
  })

  it('usa no pinta chip: su ubicación es el patio de la subasta, no stock', () => {
    const { container } = render(
      <ChipEstadoOrigen origen="usa" condicion={null} ubicacion="Houston, TX" />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
