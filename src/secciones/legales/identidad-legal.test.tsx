import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IdentidadLegal } from './identidad-legal'

const FECHA = '2026-09-10'

describe('IdentidadLegal', () => {
  it('muestra razón social, NIT y la fecha en una sola línea cuando los dos datos existen', () => {
    render(
      <IdentidadLegal
        razonSocial="El Importador de Vehículos S.R.L."
        nit="1234567890"
        fechaActualizacion={FECHA}
      />,
    )

    expect(
      screen.getByText(/El Importador de Vehículos S\.R\.L\. · NIT 1234567890 · Actualizado el/),
    ).toBeInTheDocument()
  })

  it('avisa que falta la razón social cuando viene null, sin imprimir el NIT solo', () => {
    render(<IdentidadLegal razonSocial={null} nit="1234567890" fechaActualizacion={FECHA} />)

    expect(screen.getByText(/Falta cargar razón social en la configuración/)).toBeInTheDocument()
    expect(screen.queryByText(/1234567890/)).not.toBeInTheDocument()
  })

  it('avisa que faltan los dos cuando ambos vienen null, y muestra la fecha aparte', () => {
    render(<IdentidadLegal razonSocial={null} nit={null} fechaActualizacion={FECHA} />)

    expect(
      screen.getByText(/Falta cargar razón social y NIT en la configuración/),
    ).toBeInTheDocument()
    expect(screen.getByText(/Actualizado el/)).toBeInTheDocument()
  })

  it('nunca imprime null ni un guion', () => {
    render(<IdentidadLegal razonSocial={null} nit={null} fechaActualizacion={FECHA} />)

    expect(screen.queryByText('null')).not.toBeInTheDocument()
    expect(screen.queryByText('—')).not.toBeInTheDocument()
  })
})
