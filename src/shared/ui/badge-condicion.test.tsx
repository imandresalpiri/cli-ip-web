import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BadgeCondicion } from './badge-condicion'

describe('BadgeCondicion', () => {
  it('null muestra el guion, sin etiquetas', () => {
    render(<BadgeCondicion valor={null} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })

  it('sin etiquetas propias, true/false quedan en el rótulo genérico', () => {
    const { rerender } = render(<BadgeCondicion valor={true} />)
    expect(screen.getByText('SÍ')).toBeInTheDocument()
    rerender(<BadgeCondicion valor={false} />)
    expect(screen.getByText('NO')).toBeInTheDocument()
  })

  it('con etiquetas propias, dice lo que es en vez de SÍ/NO', () => {
    const { rerender } = render(
      <BadgeCondicion
        valor={true}
        etiquetaVerdadero="Enciende y anda"
        etiquetaFalso="No enciende"
      />,
    )
    expect(screen.getByText('✓ Enciende y anda')).toBeInTheDocument()
    rerender(
      <BadgeCondicion
        valor={false}
        etiquetaVerdadero="Enciende y anda"
        etiquetaFalso="No enciende"
      />,
    )
    expect(screen.getByText('✕ No enciende')).toBeInTheDocument()
  })

  it('null con etiquetas propias sigue en el guion, no un tercer texto', () => {
    render(<BadgeCondicion valor={null} etiquetaVerdadero="Con llave" etiquetaFalso="Sin llave" />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
