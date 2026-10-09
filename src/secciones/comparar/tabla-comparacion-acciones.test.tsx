import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TablaComparacion } from './tabla-comparacion'
import {
  AHORA_MS,
  cabeceras,
  contacto,
  tresLotes,
  vehiculoOficina,
  vehiculoUsa,
} from './tabla-comparacion.fixtures'

describe('TablaComparacion — quitar, agregar y contactar', () => {
  it('Quitar con 2 lotes lleva al catálogo con el que queda marcado', () => {
    render(
      <TablaComparacion
        vehiculos={[vehiculoUsa(), vehiculoOficina()]}
        ahoraMs={AHORA_MS}
        botonContacto={contacto}
      />,
    )
    const quitarUsa = cabeceras().getByRole('link', {
      name: 'Quitar Toyota Corolla 2021 de la comparación',
    })
    expect(quitarUsa).toHaveAttribute('href', '/vehiculos?comparar=oficina%3Anissan-frontier-pro4x')
    const quitarOficina = cabeceras().getByRole('link', {
      name: 'Quitar Nissan Frontier PRO4X de la comparación',
    })
    expect(quitarOficina).toHaveAttribute('href', '/vehiculos?comparar=usa%3Atoyota-corolla-2021')
  })

  it('Quitar con 3 lotes sigue en la comparación con los dos que quedan', () => {
    render(<TablaComparacion vehiculos={tresLotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    const quitar = cabeceras().getByRole('link', {
      name: 'Quitar Nissan Frontier PRO4X de la comparación',
    })
    expect(quitar).toHaveAttribute(
      'href',
      '/comparar?comparar=usa%3Atoyota-corolla-2021,usa%3Ahonda-civic-2020',
    )
  })

  it('con 2 lotes hay columna «Agregar» y el enlace abre el catálogo con la selección', () => {
    render(
      <TablaComparacion
        vehiculos={[vehiculoUsa(), vehiculoOficina()]}
        ahoraMs={AHORA_MS}
        botonContacto={contacto}
      />,
    )
    const columna = cabeceras().getByRole('link', { name: 'Agregar otro vehículo' })
    expect(columna).toHaveAttribute(
      'href',
      '/vehiculos?comparar=usa%3Atoyota-corolla-2021,oficina%3Anissan-frontier-pro4x',
    )
    // La columna es una celda, no un encabezado (E.4): 2 encabezados de vehículo.
    expect(cabeceras().getAllByRole('columnheader')).toHaveLength(2)
    // Y el mismo enlace pasa al pie para el teléfono.
    expect(screen.getAllByRole('link', { name: 'Agregar otro vehículo' })).toHaveLength(2)
    expect(screen.queryByText(/Máximo 3 vehículos/)).not.toBeInTheDocument()
  })

  it('con el máximo no hay «Agregar» y una línea dice por qué', () => {
    render(<TablaComparacion vehiculos={tresLotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    expect(screen.queryByRole('link', { name: 'Agregar otro vehículo' })).not.toBeInTheDocument()
    expect(screen.getByText('Máximo 3 vehículos. Quitá uno para sumar otro.')).toBeInTheDocument()
  })

  it('un botón de contacto por columna, en el orden de las columnas', () => {
    render(<TablaComparacion vehiculos={tresLotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    const botones = screen.getAllByRole('button', { name: /^Contactar por / })
    expect(botones.map((boton) => boton.textContent)).toEqual([
      'Contactar por Toyota Corolla 2021',
      'Contactar por Nissan Frontier PRO4X',
      'Contactar por Honda Civic 2020',
    ])
    // Están en la última fila, una por celda de vehículo.
    const pie = screen.getByRole('table').querySelector('tfoot')
    expect(pie).not.toBeNull()
    expect(within(pie as HTMLElement).getAllByRole('button')).toHaveLength(3)
  })
})
