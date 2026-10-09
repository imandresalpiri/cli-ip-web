import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BadgeCierre } from './badge-cierre'

describe('BadgeCierre', () => {
  it('pinta la pastilla roja con el tiempo restante cuando la subasta está abierta', () => {
    render(<BadgeCierre badge={{ urgente: true, texto: '9h 12m' }} />)
    expect(screen.getByText('9h 12m')).toBeInTheDocument()
  })

  it('no pinta texto suelto para «Stock» ni «Sin fecha»', () => {
    const { container, rerender } = render(
      <BadgeCierre badge={{ urgente: false, texto: 'Stock' }} />,
    )
    expect(container).toBeEmptyDOMElement()

    rerender(<BadgeCierre badge={{ urgente: false, texto: 'Sin fecha' }} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('sin badge (cierre pasado) no pinta nada', () => {
    const { container } = render(<BadgeCierre badge={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
