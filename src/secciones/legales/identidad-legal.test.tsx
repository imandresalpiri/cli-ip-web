import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IdentidadLegal } from './identidad-legal'

describe('IdentidadLegal', () => {
  it('muestra razón social y NIT cuando los dos existen', () => {
    render(<IdentidadLegal razonSocial="El Importador de Vehículos S.R.L." nit="1234567890" />)

    expect(
      screen.getByText('El Importador de Vehículos S.R.L. · NIT 1234567890'),
    ).toBeInTheDocument()
  })

  it('avisa que falta la razón social cuando viene null, sin imprimir el NIT solo', () => {
    render(<IdentidadLegal razonSocial={null} nit="1234567890" />)

    expect(screen.getByText(/Falta cargar razón social en la configuración/)).toBeInTheDocument()
    expect(screen.queryByText(/1234567890/)).not.toBeInTheDocument()
  })

  it('avisa que faltan los dos cuando ambos vienen null', () => {
    render(<IdentidadLegal razonSocial={null} nit={null} />)

    expect(
      screen.getByText(/Falta cargar razón social y NIT en la configuración/),
    ).toBeInTheDocument()
  })

  it('nunca imprime null ni un guion', () => {
    render(<IdentidadLegal razonSocial={null} nit={null} />)

    expect(screen.queryByText('null')).not.toBeInTheDocument()
    expect(screen.queryByText('—')).not.toBeInTheDocument()
  })
})
