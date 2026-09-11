import { describe, expect, it } from 'vitest'
import { mapearFilaPregunta, type FilaPregunta } from './mapper'

function filaBase(): FilaPregunta {
  return {
    pregunta: '¿Cuánto tarda importar un vehículo?',
    respuesta: 'Entre 8 y 12 semanas desde que se gana la subasta.',
    categoria: 'usa',
    orden: 1,
  }
}

describe('mapearFilaPregunta', () => {
  it('mapea una fila completa', () => {
    const pregunta = mapearFilaPregunta(filaBase())
    expect(pregunta).toEqual({
      pregunta: '¿Cuánto tarda importar un vehículo?',
      respuesta: 'Entre 8 y 12 semanas desde que se gana la subasta.',
    })
  })

  it('no incluye categoria ni orden en el dominio', () => {
    const pregunta = mapearFilaPregunta(filaBase())
    expect(pregunta).not.toHaveProperty('categoria')
    expect(pregunta).not.toHaveProperty('orden')
  })

  it('lanza si pregunta llega null', () => {
    expect(() => mapearFilaPregunta({ ...filaBase(), pregunta: null })).toThrow()
  })

  it('lanza si respuesta llega null', () => {
    expect(() => mapearFilaPregunta({ ...filaBase(), respuesta: null })).toThrow()
  })
})
