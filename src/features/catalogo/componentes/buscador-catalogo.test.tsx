import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'
import { BuscadorCatalogo } from './buscador-catalogo'

function renderBuscador(
  searchParams?: string,
  onUrlUpdate?: (evento: { queryString: string }) => void,
) {
  return render(<BuscadorCatalogo />, {
    wrapper: withNuqsTestingAdapter({ searchParams, onUrlUpdate }),
  })
}

function campo() {
  return screen.getByPlaceholderText('Buscar por título, marca o modelo')
}

describe('BuscadorCatalogo', () => {
  it('tipear no navega: nada llega a la URL hasta enviar', () => {
    const onUrlUpdate = vi.fn()
    renderBuscador('', onUrlUpdate)
    fireEvent.change(campo(), { target: { value: 'corolla' } })
    expect(campo()).toHaveValue('corolla')
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('enviar el formulario manda el término a `q` y vuelve a la página 1', async () => {
    const onUrlUpdate = vi.fn()
    renderBuscador('?pagina=3', onUrlUpdate)
    fireEvent.change(campo(), { target: { value: 'corolla' } })
    fireEvent.submit(screen.getByRole('search'))
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1))
    const queryString = onUrlUpdate.mock.calls.at(0)?.[0].queryString as string
    expect(queryString).toContain('q=corolla')
    expect(queryString).not.toContain('pagina=')
  })

  it('recorta espacios y una cadena vacía o de solo espacios no manda `q`', () => {
    const onUrlUpdate = vi.fn()
    renderBuscador('', onUrlUpdate)
    fireEvent.change(campo(), { target: { value: '   ' } })
    fireEvent.submit(screen.getByRole('search'))
    // El valor recortado ('') es igual al aplicado (''): no hay nada que enviar.
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('enviar sin haber cambiado nada no navega', () => {
    const onUrlUpdate = vi.fn()
    renderBuscador('?q=corolla', onUrlUpdate)
    fireEvent.submit(screen.getByRole('search'))
    expect(onUrlUpdate).not.toHaveBeenCalled()
  })

  it('una URL con `q` ya aplicado precarga el campo', () => {
    renderBuscador('?q=corolla')
    expect(campo()).toHaveValue('corolla')
  })
})
