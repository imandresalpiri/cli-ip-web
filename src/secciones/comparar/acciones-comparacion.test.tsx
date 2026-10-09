import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccionesComparacion } from './acciones-comparacion'

describe('AccionesComparacion', () => {
  it('«Volver al catálogo» conserva la selección que se venía comparando', () => {
    render(<AccionesComparacion hrefCatalogo="/vehiculos?comparar=usa%3Aa,oficina%3Ab" />)
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute(
      'href',
      '/vehiculos?comparar=usa%3Aa,oficina%3Ab',
    )
  })

  it('ya no trae un botón de contacto genérico: el contacto es por vehículo', () => {
    render(<AccionesComparacion hrefCatalogo="/vehiculos" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
