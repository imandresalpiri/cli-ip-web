import { describe, expect, it } from 'vitest'
import { paramsOValorInexistente } from './params-estaticos'

describe('paramsOValorInexistente', () => {
  it('mapea cada fila real al campo pedido', () => {
    const filas = [{ slug: 'guia-a' }, { slug: 'guia-b' }]
    expect(paramsOValorInexistente(filas, (f) => f.slug, 'slug', 'sin-guias-publicadas')).toEqual([
      { slug: 'guia-a' },
      { slug: 'guia-b' },
    ])
  })

  it('con la lista vacía, devuelve un único valor inexistente', () => {
    expect(
      paramsOValorInexistente([], (f: { slug: string }) => f.slug, 'slug', 'sin-guias-publicadas'),
    ).toEqual([{ slug: 'sin-guias-publicadas' }])
  })

  it('nunca devuelve un arreglo vacío', () => {
    const resultado = paramsOValorInexistente(
      [] as { handle: string }[],
      (f) => f.handle,
      'handle',
      'sin-asesores-publicados',
    )
    expect(resultado.length).toBeGreaterThan(0)
  })
})
