import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Pregunta } from '@/entities/pregunta/tipos'
import { ListaPreguntas } from './lista-preguntas'

function pregunta(datos: Partial<Pregunta>): Pregunta {
  return { pregunta: '¿?', respuesta: 'Sí.', categoria: 'General', ...datos }
}

describe('ListaPreguntas', () => {
  it('agrupa por categoría conservando el orden de llegada, sin reordenar', () => {
    const preguntas = [
      pregunta({ pregunta: '¿Cuánto tarda?', categoria: 'EE. UU.' }),
      pregunta({ pregunta: '¿Cómo pago?', categoria: 'Pagos' }),
      pregunta({ pregunta: '¿Qué daño tiene?', categoria: 'EE. UU.' }),
    ]
    render(<ListaPreguntas preguntas={preguntas} />)

    const categorias = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(categorias).toEqual(['EE. UU.', 'Pagos'])

    const toc = screen.getAllByRole('link').map((a) => a.textContent)
    expect(toc).toEqual(['EE. UU.', 'Pagos'])
  })

  it('numera las preguntas de forma corrida, no reiniciada por categoría', () => {
    const preguntas = [
      pregunta({ pregunta: '¿Uno?', categoria: 'A' }),
      pregunta({ pregunta: '¿Dos?', categoria: 'B' }),
      pregunta({ pregunta: '¿Tres?', categoria: 'A' }),
    ]
    render(<ListaPreguntas preguntas={preguntas} />)

    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('02')).toBeInTheDocument()
    expect(screen.getByText('03')).toBeInTheDocument()
  })

  it('ancla cada categoría a un id derivado de su nombre, sin duplicar ids', () => {
    const preguntas = [
      pregunta({ pregunta: '¿Uno?', categoria: 'EE. UU.' }),
      pregunta({ pregunta: '¿Dos?', categoria: 'China' }),
    ]
    const { container } = render(<ListaPreguntas preguntas={preguntas} />)

    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id)
    expect(ids).toEqual(['ee-uu', 'china'])
  })
})
