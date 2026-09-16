import { describe, expect, it } from 'vitest'
import { filtrosDe, pendientesIguales } from './filtros-pendientes'
import type { EstadoUrlCatalogo } from './filtros'

const BASE: EstadoUrlCatalogo = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  anio: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
  q: null,
  pagina: 1,
  orden: 'cierre',
  comparar: null,
  vista: 'tabla',
}

describe('filtrosDe', () => {
  it('descarta pagina, orden, comparar y vista', () => {
    const filtros = filtrosDe({
      ...BASE,
      pagina: 3,
      orden: 'anio',
      comparar: ['a'],
      vista: 'lista',
    })
    expect(filtros).not.toHaveProperty('pagina')
    expect(filtros).not.toHaveProperty('orden')
    expect(filtros).not.toHaveProperty('comparar')
    expect(filtros).not.toHaveProperty('vista')
  })

  it('conserva los campos de faceta', () => {
    const filtros = filtrosDe({ ...BASE, origen: ['usa'], marca: ['Toyota'], precioMin: 5000 })
    expect(filtros).toMatchObject({ origen: ['usa'], marca: ['Toyota'], precioMin: 5000 })
  })
})

describe('pendientesIguales', () => {
  it('dos listas con los mismos valores en distinto orden son iguales', () => {
    const a = filtrosDe({ ...BASE, marca: ['Toyota', 'Honda'] })
    const b = filtrosDe({ ...BASE, marca: ['Honda', 'Toyota'] })
    expect(pendientesIguales(a, b)).toBe(true)
  })

  it('null y [] no son iguales a una lista con contenido', () => {
    const vacio = filtrosDe(BASE)
    const conMarca = filtrosDe({ ...BASE, marca: ['Toyota'] })
    expect(pendientesIguales(vacio, conMarca)).toBe(false)
  })

  it('detecta una diferencia en un campo escalar', () => {
    const a = filtrosDe({ ...BASE, precioMin: 5000 })
    const b = filtrosDe({ ...BASE, precioMin: 6000 })
    expect(pendientesIguales(a, b)).toBe(false)
  })

  it('dos estados idénticos son iguales', () => {
    const estado = filtrosDe({ ...BASE, origen: ['usa', 'china'], enciendeYAnda: true })
    expect(
      pendientesIguales(
        estado,
        filtrosDe({ ...BASE, origen: ['usa', 'china'], enciendeYAnda: true }),
      ),
    ).toBe(true)
  })
})
