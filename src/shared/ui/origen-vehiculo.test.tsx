import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChipEstadoOrigen, ChipOrigenCompacto } from './origen-vehiculo'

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

describe('ChipOrigenCompacto', () => {
  it('oficina dice el origen y la ciudad; sin ciudad, que está disponible', () => {
    const { rerender } = render(
      <ChipOrigenCompacto origen="oficina" condicion={null} ubicacion="Cochabamba" />,
    )
    expect(screen.getByText('Oficina · Cochabamba')).toBeInTheDocument()

    rerender(<ChipOrigenCompacto origen="oficina" condicion={null} />)
    expect(screen.getByText('Oficina · Disponible')).toBeInTheDocument()
  })

  it('china nueva dice «China · 0 km»; usada, solo el origen', () => {
    const { rerender } = render(<ChipOrigenCompacto origen="china" condicion="new" />)
    expect(screen.getByText('China · 0 km')).toBeInTheDocument()

    rerender(<ChipOrigenCompacto origen="china" condicion="used" />)
    expect(screen.getByText('Catálogo China')).toBeInTheDocument()
  })

  it('una subasta dice su origen y nunca la sede como si fuera stock', () => {
    render(<ChipOrigenCompacto origen="usa" condicion={null} ubicacion="Houston, TX" />)
    expect(screen.getByText('Subasta EE. UU.')).toBeInTheDocument()
    expect(screen.queryByText(/Houston/u)).not.toBeInTheDocument()
  })
})
