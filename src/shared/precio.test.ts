import { describe, expect, it } from 'vitest'
import {
  calcularRangoPrecio,
  formatearMiles,
  formatearMontoUsd,
  formatearPrecioBob,
  formatearPrecioUsd,
} from './precio'

describe('formatearPrecioUsd', () => {
  it('da el rango formateado para un valor normal', () => {
    expect(formatearPrecioUsd(21400)).toBe('$us 19.300 – 24.000')
  })

  it('dice "Consultar precio" cuando es NULL', () => {
    expect(formatearPrecioUsd(null)).toBe('Consultar precio')
  })

  it('dice "Consultar precio" en cero, nunca $0', () => {
    expect(formatearPrecioUsd(0)).toBe('Consultar precio')
  })

  it('nunca deja el mínimo en negativo con un número muy chico', () => {
    const rango = calcularRangoPrecio(50)
    expect(rango.minimo).toBeGreaterThanOrEqual(0)
    expect(rango.maximo).toBeGreaterThanOrEqual(rango.minimo)
  })

  it('formatea un número muy grande con separador de miles', () => {
    expect(formatearPrecioUsd(1250000)).toBe('$us 1.125.000 – 1.400.000')
  })

  it('el redondeo a centenas nunca invierte el rango', () => {
    for (const precio of [1, 10, 99, 149, 999, 12345, 999999]) {
      const { minimo, maximo } = calcularRangoPrecio(precio)
      expect(maximo).toBeGreaterThanOrEqual(minimo)
    }
  })

  it('con techo mayor que el piso muestra el rango real, sin aplicar el margen', () => {
    expect(formatearPrecioUsd(18500, 21500)).toBe('$us 18.500 – 21.500')
  })

  it('con techo igual al piso (holgura 0) muestra un solo número', () => {
    expect(formatearPrecioUsd(14500, 14500)).toBe('$us 14.500')
    expect(formatearPrecioUsd(20000, 20000)).toBe('$us 20.000')
  })

  it('con techo NULL cae al respaldo −10/+12, igual que sin segundo argumento', () => {
    expect(formatearPrecioUsd(21400, null)).toBe('$us 19.300 – 24.000')
    expect(formatearPrecioUsd(21400, undefined)).toBe(formatearPrecioUsd(21400, null))
  })

  it('con techo menor que el piso (dato inválido) pinta el piso solo, nunca un rango invertido', () => {
    expect(formatearPrecioUsd(20000, 18000)).toBe('$us 20.000')
  })

  it('con techo en cero y piso válido pinta el piso solo', () => {
    expect(formatearPrecioUsd(20000, 0)).toBe('$us 20.000')
  })

  it('compara lo que se vería escrito: 14.500,4 y 14.500,2 son un solo número', () => {
    expect(formatearPrecioUsd(14500.4, 14500.2)).toBe('$us 14.500')
    expect(formatearPrecioUsd(14500.4, 14500.45)).toBe('$us 14.500')
  })

  it('dice "Consultar precio" con precioUsd NULL aunque venga el techo', () => {
    expect(formatearPrecioUsd(null, 21500)).toBe('Consultar precio')
  })

  it('dice "Consultar precio" con piso cero aunque venga el techo, nunca «$us 0»', () => {
    expect(formatearPrecioUsd(0, 0)).toBe('Consultar precio')
    expect(formatearPrecioUsd(0, 21500)).toBe('Consultar precio')
    expect(formatearPrecioUsd(-100, 100)).toBe('Consultar precio')
  })

  it('un piso que redondea a cero tampoco se escribe «$us 0»', () => {
    expect(formatearPrecioUsd(0.4)).toBe('Consultar precio')
    expect(formatearPrecioUsd(0.4, 0.4)).toBe('Consultar precio')
  })
})

describe('formatearPrecioBob', () => {
  it('da null cuando no viene precio en bolivianos', () => {
    expect(formatearPrecioBob(null)).toBeNull()
  })

  it('da null con precio cero, nunca «Bs 0»', () => {
    expect(formatearPrecioBob(0)).toBeNull()
    expect(formatearPrecioBob(0, 0)).toBeNull()
    expect(formatearPrecioBob(0, 149000)).toBeNull()
  })

  it('da el mismo tratamiento de rango que el precio en dólares (respaldo)', () => {
    expect(formatearPrecioBob(148000)).toBe('Bs 133.200 – 165.800')
    expect(formatearPrecioBob(148000, null)).toBe('Bs 133.200 – 165.800')
  })

  it('con techo mayor que el piso muestra el rango real, sin aplicar el margen', () => {
    expect(formatearPrecioBob(128000, 149000)).toBe('Bs 128.000 – 149.000')
  })

  it('con techo igual al piso muestra un solo número', () => {
    expect(formatearPrecioBob(100920, 100920)).toBe('Bs 100.920')
  })

  it('con techo menor que el piso pinta el piso solo', () => {
    expect(formatearPrecioBob(128000, 120000)).toBe('Bs 128.000')
  })
})

describe('formatearMiles', () => {
  it('agrega un punto cada tres dígitos', () => {
    expect(formatearMiles(15000)).toBe('15.000')
  })

  it('no agrega separador antes de tres dígitos', () => {
    expect(formatearMiles(500)).toBe('500')
  })

  it('redondea decimales', () => {
    expect(formatearMiles(1250.6)).toBe('1.251')
  })
})

describe('formatearMontoUsd', () => {
  it('formatea un monto único, sin margen ni rango', () => {
    expect(formatearMontoUsd(18810)).toBe('$us 18.810')
  })

  it('redondea decimales', () => {
    expect(formatearMontoUsd(24899.6)).toBe('$us 24.900')
  })
})
