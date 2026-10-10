import { describe, expect, it } from 'vitest'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { MAX_LOTES_SIN_REMATE, inventarioSinRemate } from './inventario-sin-remate'

type Lote = { id: string; origen: OrigenVehiculo }

const lote = (id: string, origen: OrigenVehiculo): Lote => ({ id, origen })
const ids = (lotes: Lote[]) => lotes.map(({ id }) => id)

describe('inventarioSinRemate', () => {
  it('sin lotes, o solo con subastas, queda vacío', () => {
    const vacio = { lotes: [], total: 0, deChina: 0, enOficina: 0 }
    expect(inventarioSinRemate([])).toEqual(vacio)
    expect(inventarioSinRemate([lote('a', 'usa'), lote('b', 'usa')])).toEqual(vacio)
  })

  it('deja fuera las subastas y conserva el orden en que llegan los lotes', () => {
    const inventario = inventarioSinRemate([
      lote('china-1', 'china'),
      lote('subasta', 'usa'),
      lote('oficina-1', 'oficina'),
      lote('china-2', 'china'),
    ])
    expect(ids(inventario.lotes)).toEqual(['china-1', 'oficina-1', 'china-2'])
    expect(inventario).toMatchObject({ total: 3, deChina: 2, enOficina: 1 })
  })

  it('con un solo lote devuelve ese lote', () => {
    const inventario = inventarioSinRemate([lote('unico', 'oficina')])
    expect(ids(inventario.lotes)).toEqual(['unico'])
    expect(inventario).toMatchObject({ total: 1, deChina: 0, enOficina: 1 })
  })

  it('corta en el máximo de tarjetas, pero cuenta todo el inventario', () => {
    const muchos = Array.from({ length: 11 }, (_, i) =>
      lote(`l${i.toString()}`, i % 2 === 0 ? 'oficina' : 'china'),
    )
    const inventario = inventarioSinRemate(muchos)
    expect(MAX_LOTES_SIN_REMATE).toBe(6)
    expect(ids(inventario.lotes)).toEqual(['l0', 'l1', 'l2', 'l3', 'l4', 'l5'])
    expect(inventario).toMatchObject({ total: 11, deChina: 5, enOficina: 6 })
  })

  it('no repite el lote de la hoja en una tarjeta, pero sí lo cuenta', () => {
    const inventario = inventarioSinRemate(
      [lote('hoja', 'oficina'), lote('otro', 'oficina'), lote('china', 'china')],
      'hoja',
    )
    expect(ids(inventario.lotes)).toEqual(['otro', 'china'])
    expect(inventario).toMatchObject({ total: 3, deChina: 1, enOficina: 2 })
  })

  it('excluido un lote, completa las tarjetas con el siguiente', () => {
    const muchos = Array.from({ length: 8 }, (_, i) => lote(`l${i.toString()}`, 'oficina'))
    expect(ids(inventarioSinRemate(muchos, 'l0').lotes)).toEqual([
      'l1',
      'l2',
      'l3',
      'l4',
      'l5',
      'l6',
    ])
  })

  it('si el único lote en stock es el de la hoja, no quedan tarjetas', () => {
    const inventario = inventarioSinRemate([lote('hoja', 'china')], 'hoja')
    expect(inventario.lotes).toEqual([])
    expect(inventario.total).toBe(1)
  })

  it('no muta la lista que recibe', () => {
    const lotes = [lote('a', 'china'), lote('b', 'usa'), lote('c', 'oficina')]
    const copia = [...lotes]
    inventarioSinRemate(lotes, 'a')
    expect(lotes).toEqual(copia)
  })
})
