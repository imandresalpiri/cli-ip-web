import { describe, expect, it } from 'vitest'
import { coincideBusqueda, filtroBusquedaVehiculo, normalizarBusqueda } from './busqueda'

describe('normalizarBusqueda', () => {
  it('da null para una cadena vacía', () => {
    expect(normalizarBusqueda('')).toBeNull()
  })

  it('da null para una cadena de solo espacios', () => {
    expect(normalizarBusqueda('   ')).toBeNull()
  })

  it('da null para null y undefined', () => {
    expect(normalizarBusqueda(null)).toBeNull()
    expect(normalizarBusqueda(undefined)).toBeNull()
  })

  it('recorta espacios en los bordes', () => {
    expect(normalizarBusqueda('  corolla  ')).toBe('corolla')
  })
})

describe('filtroBusquedaVehiculo', () => {
  it('arma un ilike por título, marca y modelo para un término común', () => {
    expect(filtroBusquedaVehiculo('corolla')).toBe(
      'titulo.ilike."%corolla%",marca.ilike."%corolla%",modelo.ilike."%corolla%"',
    )
  })

  it('una coma en el término no abre una condición nueva', () => {
    // Sin las comillas, esta coma se leería como el separador real entre
    // condiciones — el valor esperado prueba que queda adentro del literal.
    expect(filtroBusquedaVehiculo('corolla, 2019')).toBe(
      'titulo.ilike."%corolla, 2019%",marca.ilike."%corolla, 2019%",modelo.ilike."%corolla, 2019%"',
    )
  })

  it('un paréntesis en el término no abre ni cierra un grupo', () => {
    expect(filtroBusquedaVehiculo('modelo (importado)')).toBe(
      'titulo.ilike."%modelo (importado)%",marca.ilike."%modelo (importado)%",modelo.ilike."%modelo (importado)%"',
    )
  })

  it('un punto en el término no se confunde con el separador columna.operador.valor', () => {
    expect(filtroBusquedaVehiculo('4.0L')).toBe(
      'titulo.ilike."%4.0L%",marca.ilike."%4.0L%",modelo.ilike."%4.0L%"',
    )
  })

  it('una comilla doble en el término se escapa, no rompe la cadena', () => {
    expect(filtroBusquedaVehiculo('modelo "especial"')).toBe(
      'titulo.ilike."%modelo \\"especial\\"%",marca.ilike."%modelo \\"especial\\"%",modelo.ilike."%modelo \\"especial\\"%"',
    )
  })
})

describe('coincideBusqueda', () => {
  const campos = { titulo: 'Toyota Corolla 2019', marca: 'Toyota', modelo: 'Corolla' }

  it('sin término, todo coincide', () => {
    expect(coincideBusqueda(null, campos)).toBe(true)
    expect(coincideBusqueda('   ', campos)).toBe(true)
  })

  it('coincide por título, sin distinguir mayúsculas', () => {
    expect(coincideBusqueda('corolla', campos)).toBe(true)
  })

  it('coincide por marca', () => {
    expect(coincideBusqueda('toyota', campos)).toBe(true)
  })

  it('no coincide si ninguno de los tres campos lo contiene', () => {
    expect(coincideBusqueda('honda', campos)).toBe(false)
  })

  it('no ignora acentos, a propósito, igual que ilike', () => {
    expect(
      coincideBusqueda('camion', { titulo: 'Camión de carga', marca: null, modelo: null }),
    ).toBe(false)
  })
})
