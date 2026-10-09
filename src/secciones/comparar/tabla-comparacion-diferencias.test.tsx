import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { TablaComparacion } from './tabla-comparacion'
import { AHORA_MS, contacto, vehiculoOficina, vehiculoUsa } from './tabla-comparacion.fixtures'

// El filtro es CSS (`:has()` sobre la casilla), así que el test carga las
// reglas reales de `globals.css`: lo que se verifica es que el marcado y la
// hoja de estilos se corresponden, no una copia del selector.
function reglasDeDiferencias(): string {
  const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')
  const inicio = css.indexOf('.comparador:has(.solo-cambios:checked) tr[data-coincide]')
  const fin = css.indexOf('/* Fila de la vista Lista')
  return css.slice(inicio, fin)
}

beforeAll(() => {
  const estilo = document.createElement('style')
  estilo.textContent = reglasDeDiferencias()
  document.head.appendChild(estilo)
})

afterEach(() => {
  document.body.innerHTML = ''
})

// Dos lotes que coinciden en año y transmisión, y difieren en kilometraje.
function lotes() {
  return [
    vehiculoUsa({ anio: 2021, km: 58000, transmision: 'automatic', danoPrincipal: 'Frontal' }),
    vehiculoOficina({ anio: 2021, km: 12000, transmision: 'automatic' }),
  ]
}

function fila(etiqueta: string): HTMLElement {
  const tr = screen.getByRole('rowheader', { name: etiqueta, hidden: true }).closest('tr')
  if (!tr) throw new Error(`no hay fila «${etiqueta}»`)
  return tr
}

function visible(el: HTMLElement): boolean {
  return getComputedStyle(el).display !== 'none'
}

describe('TablaComparacion — mostrar solo lo que cambia', () => {
  it('la casilla es nativa, tiene nombre accesible y nace apagada', () => {
    render(<TablaComparacion vehiculos={lotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    const casilla = screen.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' })
    expect(casilla.tagName).toBe('INPUT')
    expect(casilla).not.toBeChecked()
  })

  it('apagada, todas las filas se ven, también las que coinciden', () => {
    render(<TablaComparacion vehiculos={lotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    expect(visible(fila('Año'))).toBe(true)
    expect(visible(fila('Kilometraje'))).toBe(true)
  })

  it('tildada, oculta las filas que coinciden y deja las que difieren', () => {
    render(<TablaComparacion vehiculos={lotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' }))

    expect(visible(fila('Año'))).toBe(false)
    expect(visible(fila('Transmisión'))).toBe(false)
    expect(visible(fila('Kilometraje'))).toBe(true)
    expect(visible(fila('Origen'))).toBe(true)
  })

  it('tildada, una sección donde nada difiere desaparece con su rótulo', () => {
    const iguales = [
      vehiculoUsa({ anio: 2021, km: 58000, transmision: 'automatic', traccion: 'AWD' }),
      vehiculoUsa({
        id: 'otro',
        slug: 'otro',
        titulo: 'Otro',
        anio: 2021,
        km: 58000,
        transmision: 'automatic',
        traccion: 'AWD',
      }),
    ]
    render(<TablaComparacion vehiculos={iguales} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    const seccionVehiculo = screen.getByRole('table').querySelectorAll('tbody')[2]
    expect(seccionVehiculo?.textContent).toContain('Vehículo')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' }))

    expect(visible(seccionVehiculo as HTMLElement)).toBe(false)
  })

  it('tildada, si coinciden todas las filas aparece el aviso; apagada, no', () => {
    const identicos = [vehiculoUsa(), vehiculoUsa({ id: 'otro', slug: 'otro' })]
    render(<TablaComparacion vehiculos={identicos} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    const aviso = screen.getByText('Los vehículos coinciden en todo lo que se compara.')
    expect(visible(aviso)).toBe(false)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' }))
    expect(visible(aviso)).toBe(true)
  })

  it('con diferencias el aviso no aparece aunque la casilla esté tildada', () => {
    render(<TablaComparacion vehiculos={lotes()} ahoraMs={AHORA_MS} botonContacto={contacto} />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo lo que cambia' }))
    const aviso = screen.getByText('Los vehículos coinciden en todo lo que se compara.')
    expect(visible(aviso)).toBe(false)
  })
})
