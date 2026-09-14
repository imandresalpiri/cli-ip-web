import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'
import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { FiltrosCatalogo } from './filtros-catalogo'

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

function renderPanel(
  searchParams?: string,
  onUrlUpdate?: (evento: { queryString: string }) => void,
) {
  return render(<FiltrosCatalogo opciones={OPCIONES} contadores={CONTADORES} />, {
    wrapper: withNuqsTestingAdapter({ searchParams, onUrlUpdate }),
  })
}

describe('FiltrosCatalogo', () => {
  it('tildar una casilla actualiza el panel sin navegar', () => {
    const onUrlUpdate = vi.fn()
    renderPanel('', onUrlUpdate)
    fireEvent.click(screen.getByLabelText(/Toyota/))
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('"Ver resultados" manda el cambio pendiente a la URL y vuelve a la página 1', async () => {
    const onUrlUpdate = vi.fn()
    renderPanel('', onUrlUpdate)
    fireEvent.click(screen.getByLabelText(/Toyota/))
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }))
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1))
    const queryString = onUrlUpdate.mock.calls.at(0)?.[0].queryString as string
    expect(queryString).toContain('marca=Toyota')
    expect(queryString).not.toContain('pagina=')
  })

  it('"Ver resultados" sin haber cambiado nada no navega', () => {
    const onUrlUpdate = vi.fn()
    renderPanel('?marca=Toyota', onUrlUpdate)
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }))
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('"LIMPIAR" vacía el panel sin navegar, aunque haya cambios pendientes', () => {
    const onUrlUpdate = vi.fn()
    renderPanel('', onUrlUpdate)
    fireEvent.click(screen.getByLabelText(/Toyota/))
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: 'LIMPIAR' }))
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('una URL con filtros abre el panel con esos filtros ya aplicados, no pendientes', () => {
    renderPanel('?marca=Toyota&origen=usa')
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()
    expect(screen.getByLabelText(/Subasta EE\. UU\./)).toBeChecked()
  })

  it('el bloque de facetas de usa sigue la selección pendiente de origen, no la aplicada', () => {
    renderPanel('')
    expect(screen.getByText('Daño principal')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/Catálogo China/))
    expect(screen.queryByText('Daño principal')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/Catálogo China/))
    expect(screen.getByText('Daño principal')).toBeInTheDocument()
  })

  it('un daño pendiente sobrevive a que el bloque de usa se oculte y se muestre de nuevo', () => {
    renderPanel('')
    fireEvent.click(screen.getByLabelText(/Frontal/))
    expect(screen.getByLabelText(/Frontal/)).toBeChecked()

    fireEvent.click(screen.getByLabelText(/Catálogo China/))
    expect(screen.queryByLabelText(/Frontal/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/Catálogo China/))
    expect(screen.getByLabelText(/Frontal/)).toBeChecked()
  })

  it('cambiar algo y navegar a otra página sin aplicar descarta el cambio pendiente', () => {
    const { unmount } = renderPanel('')
    fireEvent.click(screen.getByLabelText(/Toyota/))
    expect(screen.getByLabelText(/Toyota/)).toBeChecked()
    // Una navegación real (un chip, la paginación) es un `<a href>` — full
    // reload, no un router.push — así que la instancia del panel se
    // desmonta y remonta desde cero con la URL de destino, sin el borrador.
    unmount()
    renderPanel('?pagina=2')
    expect(screen.getByLabelText(/Toyota/)).not.toBeChecked()
  })
})

describe('FiltrosCatalogo — panel colapsable', () => {
  it('el panel entero se puede contraer y volver a mostrar', () => {
    renderPanel('')
    const cuerpo = () => document.getElementById('cuerpo-filtros')
    expect(cuerpo()).not.toHaveClass('hidden')

    fireEvent.click(screen.getByRole('button', { name: 'CONTRAER' }))
    expect(screen.getByRole('button', { name: 'MOSTRAR' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(cuerpo()).toHaveClass('hidden')

    fireEvent.click(screen.getByRole('button', { name: 'MOSTRAR' }))
    expect(screen.getByRole('button', { name: 'CONTRAER' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(cuerpo()).not.toHaveClass('hidden')
  })
})
