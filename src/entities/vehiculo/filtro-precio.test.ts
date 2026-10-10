import { describe, expect, it } from 'vitest'
import { condicionesSolapamientoPrecio } from './filtro-precio'
import type { FiltrosVehiculo } from './repositorio'

type FilaPrecio = { precio_usd: number | null; precio_hasta_usd: number | null }

// Intérprete mínimo del subconjunto de sintaxis PostgREST que emite
// `condicionesSolapamientoPrecio` (`columna.operador.valor`, `and(...)`,
// `or(...)`): evalúa la condición contra una fila en vez de solo comparar el
// string, así el test fija la SEMÁNTICA de solapamiento, no la redacción.
function dividirTopNivel(cadena: string): string[] {
  const partes: string[] = []
  let profundidad = 0
  let actual = ''
  for (const caracter of cadena) {
    if (caracter === '(') profundidad++
    if (caracter === ')') profundidad--
    if (caracter === ',' && profundidad === 0) {
      partes.push(actual)
      actual = ''
      continue
    }
    actual += caracter
  }
  partes.push(actual)
  return partes
}

function evaluarCondicion(condicion: string, fila: FilaPrecio): boolean {
  if (condicion.startsWith('and(')) {
    return dividirTopNivel(condicion.slice(4, -1)).every((c) => evaluarCondicion(c, fila))
  }
  if (condicion.startsWith('or(')) {
    return dividirTopNivel(condicion.slice(3, -1)).some((c) => evaluarCondicion(c, fila))
  }
  const [columna, operador, valor] = condicion.split('.')
  const valorFila = fila[columna as keyof FilaPrecio]
  if (operador === 'is') return valor === 'null' ? valorFila == null : valorFila != null
  const numero = Number(valor)
  if (operador === 'gte') return valorFila != null && valorFila >= numero
  if (operador === 'lte') return valorFila != null && valorFila <= numero
  throw new Error(`operador desconocido: ${operador}`)
}

// Las condiciones que arma `aplicarRangoPrecio` se combinan en AND (van
// adentro de un solo `and(...)`) — mismo criterio acá.
function cumpleSolapamiento(fila: FilaPrecio, filtros: FiltrosVehiculo): boolean {
  return condicionesSolapamientoPrecio(filtros).every((condicion) =>
    evaluarCondicion(condicion, fila),
  )
}

describe('condicionesSolapamientoPrecio', () => {
  it('un rango cuyo piso entra en el tope pedido aparece, aunque su techo lo supere', () => {
    // El caso del punto 5 de la migración de precio público: 18.000–22.000
    // con "hasta 20.000" tiene que aparecer porque parte del rango (18.000 a
    // 20.000) sí entra en lo que el visitante puede pagar.
    const fila = { precio_usd: 18000, precio_hasta_usd: 22000 }
    expect(cumpleSolapamiento(fila, { precioMax: 20000 })).toBe(true)
  })

  it('un rango cuyo piso supera el tope pedido no aparece', () => {
    const fila = { precio_usd: 21000, precio_hasta_usd: 25000 }
    expect(cumpleSolapamiento(fila, { precioMax: 20000 })).toBe(false)
  })

  it('un rango cuyo techo entra en el mínimo pedido aparece, aunque su piso quede por debajo', () => {
    // La otra mitad del solapamiento: comparar `precioMin` contra
    // `precio_usd` (como hacía el filtro de un solo valor) dejaría este auto
    // afuera —18.000 no es `>= 21.000`— aunque su techo (22.000) sí entra en
    // lo que el visitante busca gastar como mínimo.
    const fila = { precio_usd: 18000, precio_hasta_usd: 22000 }
    expect(cumpleSolapamiento(fila, { precioMin: 21000 })).toBe(true)
  })

  it('un rango cuyo techo no llega al mínimo pedido no aparece', () => {
    const fila = { precio_usd: 12000, precio_hasta_usd: 15000 }
    expect(cumpleSolapamiento(fila, { precioMin: 21000 })).toBe(false)
  })

  it('sin precio_hasta_usd (show_price_ranges apagado), el propio precio_usd hace de techo', () => {
    const fila = { precio_usd: 21400, precio_hasta_usd: null }
    expect(cumpleSolapamiento(fila, { precioMin: 20000 })).toBe(true)
    expect(cumpleSolapamiento(fila, { precioMin: 22000 })).toBe(false)
  })

  it('piso y techo iguales se comportan como un punto dentro del rango pedido', () => {
    const fila = { precio_usd: 20000, precio_hasta_usd: 20000 }
    expect(cumpleSolapamiento(fila, { precioMin: 19000, precioMax: 21000 })).toBe(true)
    expect(cumpleSolapamiento(fila, { precioMin: 21000 })).toBe(false)
  })

  it('un rango de ancho cero entra con «hasta» y con «desde» iguales a su valor, y no con un «desde» mayor', () => {
    const fila = { precio_usd: 18000, precio_hasta_usd: 18000 }
    expect(cumpleSolapamiento(fila, { precioMax: 18000 })).toBe(true)
    expect(cumpleSolapamiento(fila, { precioMin: 18000 })).toBe(true)
    expect(cumpleSolapamiento(fila, { precioMin: 18100 })).toBe(false)
    expect(cumpleSolapamiento(fila, { precioMin: 18000, precioMax: 18000 })).toBe(true)
    expect(cumpleSolapamiento(fila, { precioMax: 17900 })).toBe(false)
  })
})
