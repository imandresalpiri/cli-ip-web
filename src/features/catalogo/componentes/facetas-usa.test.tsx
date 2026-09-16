import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { FiltrosPendientes, SetPendiente } from '../esquemas/filtros-pendientes'
import { CampoPrecio } from './facetas-usa'

const BASE: FiltrosPendientes = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  anio: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
  q: null,
}

function Arnes({ inicial }: { inicial: FiltrosPendientes }) {
  const [pendiente, setPendiente] = useState(inicial)
  return <CampoPrecio pendiente={pendiente} setPendiente={setPendiente as SetPendiente} />
}

function campoDesde() {
  return screen.getByLabelText('Desde') as HTMLInputElement
}

describe('CampoPrecio', () => {
  it('se llama «Puesto en Bolivia (USD)», no «Precio (USD)»', () => {
    render(<Arnes inicial={BASE} />)
    expect(screen.getByText('Puesto en Bolivia (USD)')).toBeInTheDocument()
    expect(screen.queryByText('Precio (USD)')).not.toBeInTheDocument()
  })

  it('muestra el valor con separador de miles, no los dígitos crudos', () => {
    render(<Arnes inicial={{ ...BASE, precioMin: 15000 }} />)
    expect(campoDesde()).toHaveValue('15.000')
  })

  it('escribir dígitos actualiza el valor pendiente sin puntuación', () => {
    render(<Arnes inicial={BASE} />)
    fireEvent.change(campoDesde(), { target: { value: '5000' } })
    expect(campoDesde()).toHaveValue('5.000')
  })

  it('sin rango, no muestra la casilla de incluir sin precio', () => {
    render(<Arnes inicial={BASE} />)
    expect(screen.queryByLabelText(/Incluir lotes sin precio/)).not.toBeInTheDocument()
  })

  it('con un rango puesto, la casilla aparece tildada por defecto', () => {
    render(<Arnes inicial={{ ...BASE, precioMin: 5000 }} />)
    expect(screen.getByLabelText(/Incluir lotes sin precio/)).toBeChecked()
  })

  it('destildar la casilla manda `false`, volver a tildarla vuelve a `null`', () => {
    render(<Arnes inicial={{ ...BASE, precioMin: 5000 }} />)
    const casilla = screen.getByLabelText(/Incluir lotes sin precio/)
    fireEvent.click(casilla)
    expect(casilla).not.toBeChecked()
    fireEvent.click(casilla)
    expect(casilla).toBeChecked()
  })

  it('mínimo mayor que máximo muestra el aviso, no lo oculta en silencio', () => {
    render(<Arnes inicial={{ ...BASE, precioMin: 20000, precioMax: 10000 }} />)
    expect(screen.getByText(/no puede ser mayor/)).toBeInTheDocument()
  })

  it('sin ambos extremos, no hay aviso de rango inválido', () => {
    render(<Arnes inicial={{ ...BASE, precioMin: 20000 }} />)
    expect(screen.queryByText(/no puede ser mayor/)).not.toBeInTheDocument()
  })
})
