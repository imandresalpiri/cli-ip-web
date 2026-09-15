import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'
import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { FiltrosCatalogoMovil } from './filtros-catalogo-movil'

const OPCIONES: OpcionesFiltro = {
  marcas: ['Toyota', 'Honda'],
  anios: [],
  carrocerias: ['Sedán', 'Pickup'],
  combustibles: [],
  transmisiones: [],
  danos: ['Frontal', 'Trasero'],
  codigosTitulo: ['Clean', 'Salvage'],
}

const CONTADORES: ContadoresFaceta = {
  origen: { usa: 5, china: 3, oficina: 2 },
  marca: { Toyota: 4, Honda: 3 },
  carroceria: { Sedán: 3, Pickup: 4 },
  dano: { Frontal: 2, Trasero: 1 },
  codigoTitulo: { Clean: 5, Salvage: 2 },
  enciendeYAnda: 6,
  tieneLlave: 5,
}

function renderMovil(
  searchParams?: string,
  onUrlUpdate?: (evento: { queryString: string }) => void,
) {
  return render(<FiltrosCatalogoMovil opciones={OPCIONES} contadores={CONTADORES} />, {
    wrapper: withNuqsTestingAdapter({ searchParams, onUrlUpdate }),
  })
}

function abrirDrawer() {
  fireEvent.click(screen.getByRole('button', { name: 'Filtros' }))
}

describe('FiltrosCatalogoMovil', () => {
  it('el botón "Filtros" abre el drawer con el formulario', () => {
    renderMovil('')
    expect(screen.queryByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
    abrirDrawer()
    expect(screen.getByRole('dialog', { name: 'Filtrar catálogo' })).toHaveAttribute('open')
    expect(screen.getByRole('button', { name: 'Ver resultados' })).toBeInTheDocument()
  })

  it('cerrar con Escape (evento nativo "close") descarta un cambio pendiente', async () => {
    renderMovil('')
    abrirDrawer()
    fireEvent.click(screen.getByLabelText(/Toyota/))
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()

    screen.getByRole('dialog', { name: 'Filtrar catálogo' }).dispatchEvent(new Event('close'))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Ver resultados' })).not.toBeInTheDocument(),
    )

    abrirDrawer()
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
  })

  it('tocar el fondo descarta un cambio pendiente', () => {
    renderMovil('')
    abrirDrawer()
    fireEvent.click(screen.getByLabelText(/Toyota/))
    fireEvent.click(screen.getByRole('dialog', { name: 'Filtrar catálogo' }))

    abrirDrawer()
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
  })

  it('«Cerrar» descarta un cambio pendiente sin navegar', () => {
    const onUrlUpdate = vi.fn()
    renderMovil('', onUrlUpdate)
    abrirDrawer()
    fireEvent.click(screen.getByLabelText(/Toyota/))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onUrlUpdate).not.toHaveBeenCalled()

    abrirDrawer()
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
  })

  it('«LIMPIAR» vacía el panel sin cerrar el drawer ni navegar', () => {
    const onUrlUpdate = vi.fn()
    renderMovil('', onUrlUpdate)
    abrirDrawer()
    fireEvent.click(screen.getByLabelText(/Toyota/))
    fireEvent.click(screen.getByRole('button', { name: 'LIMPIAR' }))
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
    expect(screen.getByRole('dialog', { name: 'Filtrar catálogo' })).toHaveAttribute('open')
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('"Ver resultados" aplica el cambio, navega y cierra el drawer', async () => {
    const onUrlUpdate = vi.fn()
    renderMovil('', onUrlUpdate)
    abrirDrawer()
    fireEvent.click(screen.getByLabelText(/Toyota/))
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }))

    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1))
    expect(onUrlUpdate.mock.calls.at(0)?.[0].queryString as string).toContain('marca=Toyota')
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
  })

  it('una URL con filtros abre el drawer con esos filtros ya aplicados', () => {
    renderMovil('?marca=Toyota')
    abrirDrawer()
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()
  })
})
