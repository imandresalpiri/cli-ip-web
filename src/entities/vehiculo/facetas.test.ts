import { describe, expect, it } from 'vitest'
import { calcularContadoresFaceta, type FilaFaceta } from './facetas'

function fila(datos: Partial<FilaFaceta>): FilaFaceta {
  return {
    origen: 'usa',
    titulo: null,
    marca: null,
    modelo: null,
    carroceria: null,
    danoPrincipal: null,
    codigoTitulo: null,
    enciendeYAnda: null,
    tieneLlave: null,
    ...datos,
  }
}

const filas: FilaFaceta[] = [
  fila({
    titulo: 'Toyota Corolla 2019',
    marca: 'Toyota',
    carroceria: 'Sedán',
    danoPrincipal: 'Frontal',
  }),
  fila({
    titulo: 'Toyota RAV4 2020',
    marca: 'Toyota',
    carroceria: 'SUV',
    danoPrincipal: 'Lateral',
  }),
  fila({
    titulo: 'Honda Civic 2018',
    marca: 'Honda',
    carroceria: 'Sedán',
    danoPrincipal: 'Frontal',
  }),
  fila({ titulo: 'BYD Song 2022', origen: 'china', marca: 'BYD', carroceria: 'SUV' }),
]

describe('calcularContadoresFaceta', () => {
  it('cuenta cada valor sin ningún filtro activo', () => {
    const contadores = calcularContadoresFaceta(filas, {})
    expect(contadores.marca).toEqual({ Toyota: 2, Honda: 1, BYD: 1 })
  })

  it('el contador de una faceta no cae a cero al marcar su propia opción', () => {
    const contadores = calcularContadoresFaceta(filas, { marca: ['Toyota'] })
    // Marca sigue contando contra el resto de filtros (ninguno más acá), no
    // contra sí misma: Toyota se queda en 2, no en 0 ni recortada a 1.
    expect(contadores.marca['Toyota']).toBe(2)
  })

  it('un filtro de otra faceta sí recorta el contador de la faceta actual', () => {
    const contadores = calcularContadoresFaceta(filas, { carroceria: ['Sedán'] })
    expect(contadores.marca).toEqual({ Toyota: 1, Honda: 1 })
  })

  it('dano y codigoTitulo excluyen naturalmente china/oficina, sin lógica de origen aparte', () => {
    const contadores = calcularContadoresFaceta(filas, {})
    expect(contadores.dano).toEqual({ Frontal: 2, Lateral: 1 })
  })

  it('q recorta el conteo de todas las facetas, nunca solo la que se está contando', () => {
    const contadores = calcularContadoresFaceta(filas, { q: 'toyota' })
    expect(contadores.marca).toEqual({ Toyota: 2 })
    expect(contadores.carroceria).toEqual({ Sedán: 1, SUV: 1 })
  })

  it('q nunca se excluye a sí mismo: no es una faceta con casillas propias', () => {
    const contadores = calcularContadoresFaceta(filas, { q: 'rav4', marca: ['Toyota'] })
    // Sigue exigiendo marca=Toyota (fuera del "excluir" de marca) Y el texto.
    expect(contadores.marca).toEqual({ Toyota: 1 })
  })

  it('q vacío o de solo espacios no recorta nada', () => {
    const contadores = calcularContadoresFaceta(filas, { q: '   ' })
    expect(contadores.marca).toEqual({ Toyota: 2, Honda: 1, BYD: 1 })
  })
})
