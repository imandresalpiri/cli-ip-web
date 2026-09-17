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

  it('con precioHastaUsd muestra el rango real, sin aplicar el margen', () => {
    expect(formatearPrecioUsd(18500, 21500)).toBe('$us 18.500 – 21.500')
  })

  it('precioHastaUsd igual al piso sigue siendo un rango, no colapsa a un solo número', () => {
    expect(formatearPrecioUsd(20000, 20000)).toBe('$us 20.000 – 20.000')
  })

  it('dice "Consultar precio" con precioUsd NULL aunque venga precioHastaUsd', () => {
    expect(formatearPrecioUsd(null, 21500)).toBe('Consultar precio')
  })
})

describe('formatearPrecioBob', () => {
  it('da null cuando no viene precio en bolivianos', () => {
    expect(formatearPrecioBob(null)).toBeNull()
  })

  it('da el mismo tratamiento de rango que el precio en dólares', () => {
    expect(formatearPrecioBob(148000)).toBe('Bs 133.200 – 165.800')
  })

  it('con precioBobHasta muestra el rango real, sin aplicar el margen', () => {
    expect(formatearPrecioBob(128000, 149000)).toBe('Bs 128.000 – 149.000')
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
