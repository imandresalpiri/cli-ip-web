import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Drawer } from './drawer'

function renderDrawer(abierto: boolean, onCerrar = vi.fn()) {
  const resultado = render(
    <Drawer abierto={abierto} onCerrar={onCerrar} etiqueta="Filtrar catálogo">
      <button type="button">Contenido</button>
    </Drawer>,
  )
  return { ...resultado, onCerrar }
}

describe('Drawer', () => {
  it('abierto=true llama a showModal y el diálogo queda abierto', () => {
    renderDrawer(true)
    expect(screen.getByRole('dialog', { name: 'Filtrar catálogo' })).toHaveAttribute('open')
  })

  it('abierto=false no abre el diálogo', () => {
    renderDrawer(false)
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open')
  })

  it('tocar el fondo (el propio <dialog>, no su contenido) llama a onCerrar', () => {
    const { onCerrar } = renderDrawer(true)
    fireEvent.click(screen.getByRole('dialog', { name: 'Filtrar catálogo' }))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('tocar el contenido no llama a onCerrar', () => {
    const { onCerrar } = renderDrawer(true)
    fireEvent.click(screen.getByRole('button', { name: 'Contenido' }))
    expect(onCerrar).not.toHaveBeenCalled()
  })

  it('el evento nativo "close" (Escape) llama a onCerrar', () => {
    const { onCerrar } = renderDrawer(true)
    screen.getByRole('dialog', { name: 'Filtrar catálogo' }).dispatchEvent(new Event('close'))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('direccion por defecto es "abajo"', () => {
    renderDrawer(true)
    expect(screen.getByRole('dialog', { name: 'Filtrar catálogo' })).toHaveAttribute(
      'data-direccion',
      'abajo',
    )
  })
})
